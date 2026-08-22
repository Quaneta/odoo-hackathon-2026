from django.shortcuts import get_object_or_404
from rest_framework import status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Expense
from .services import BudgetService
from .serializers import ExpenseSerializer, TargetBudgetSerializer
from apps.trips.models import Trip


class TripBudgetSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get_trip(self, trip_id, user):
        return get_object_or_404(Trip, id=trip_id, user=user)

    def get(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        budget_data = BudgetService.calculate_trip_budget(trip)

        # Include serialized expenses list for single-request dashboard loading
        expenses = Expense.objects.filter(trip=trip).order_by('-expense_date', '-created_at')
        budget_data['expenses'] = ExpenseSerializer(expenses, many=True).data

        return Response(budget_data, status=status.HTTP_200_OK)

    def patch(self, request, trip_id):
        """Allows updating target_budget directly via budget endpoint."""
        trip = self.get_trip(trip_id, request.user)
        serializer = TargetBudgetSerializer(trip, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        budget_data = BudgetService.calculate_trip_budget(trip)
        expenses = Expense.objects.filter(trip=trip).order_by('-expense_date', '-created_at')
        budget_data['expenses'] = ExpenseSerializer(expenses, many=True).data

        return Response(budget_data, status=status.HTTP_200_OK)


class TripTargetBudgetUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, trip_id):
        trip = get_object_or_404(Trip, id=trip_id, user=request.user)
        serializer = TargetBudgetSerializer(trip, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        budget_data = BudgetService.calculate_trip_budget(trip)
        return Response(budget_data, status=status.HTTP_200_OK)


class TripExpenseListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get_trip(self, trip_id, user):
        return get_object_or_404(Trip, id=trip_id, user=user)

    def get(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        queryset = Expense.objects.filter(trip=trip).order_by('-expense_date', '-created_at')

        category = request.query_params.get('category')
        if category and category.upper() != 'ALL':
            norm_cat = BudgetService.normalize_category(category)
            queryset = queryset.filter(category__iexact=norm_cat)

        serializer = ExpenseSerializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        serializer = ExpenseSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        expense = serializer.save(trip=trip)
        return Response(ExpenseSerializer(expense).data, status=status.HTTP_201_CREATED)


class ExpenseDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_expense(self, pk, user):
        expense = get_object_or_404(Expense.objects.select_related('trip'), pk=pk)
        if expense.trip.user != user:
            return None
        return expense

    def get(self, request, pk):
        expense = self.get_expense(pk, request.user)
        if not expense:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(ExpenseSerializer(expense).data, status=status.HTTP_200_OK)

    def patch(self, request, pk):
        expense = self.get_expense(pk, request.user)
        if not expense:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ExpenseSerializer(expense, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        expense = self.get_expense(pk, request.user)
        if not expense:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        expense.delete()
        return Response(
            {'message': 'Expense deleted successfully.'},
            status=status.HTTP_204_NO_CONTENT
        )
