from django.db.models import Q
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny

from .models import Activity, ActivityCategory
from .serializers import ActivitySerializer
from apps.destinations.models import Destination
from apps.destinations.views import seed_destinations_if_empty


CURATED_ACTIVITIES = [
    # Paris (PAR)
    {
        'city_code': 'PAR',
        'name': 'Eiffel Tower Summit & Guided Architecture Tour',
        'description': 'Ascend to the top deck of the Eiffel Tower with an expert guide and enjoy panoramic views across Paris.',
        'category': ActivityCategory.SIGHTSEEING,
        'estimated_cost': 45.00,
        'estimated_duration_minutes': 150,
        'rating': 4.85,
        'image_url': 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'PAR',
        'name': 'Louvre Museum Masterpieces & Mona Lisa Walk',
        'description': 'Explore the world-renowned treasures of the Louvre including the Mona Lisa, Venus de Milo, and Winged Victory.',
        'category': ActivityCategory.CULTURE,
        'estimated_cost': 26.00,
        'estimated_duration_minutes': 180,
        'rating': 4.90,
        'image_url': 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'PAR',
        'name': 'Montmartre Pastry & Bakery Food Tasting',
        'description': 'Sample artisanal croissants, macarons, and warm baguettes in the historic bohemian alleys of Montmartre.',
        'category': ActivityCategory.FOOD,
        'estimated_cost': 55.00,
        'estimated_duration_minutes': 120,
        'rating': 4.75,
        'image_url': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'PAR',
        'name': 'Seine River Sunset Cruise & Sightseeing',
        'description': 'Glide past Notre-Dame, the Musée d’Orsay, and illuminated Parisian bridges during golden hour.',
        'category': ActivityCategory.ADVENTURE,
        'estimated_cost': 35.00,
        'estimated_duration_minutes': 90,
        'rating': 4.70,
        'image_url': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'PAR',
        'name': 'Luxembourg Gardens Botanical Walk & Relaxation',
        'description': 'Stroll through lush French formal gardens, tree-lined promenades, and relax beside the Medici Fountain.',
        'category': ActivityCategory.RELAXATION,
        'estimated_cost': 0.00,
        'estimated_duration_minutes': 75,
        'rating': 4.80,
        'image_url': 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
    },

    # Tokyo (TYO)
    {
        'city_code': 'TYO',
        'name': 'Tsukiji Outer Market Culinary & Sushi Tour',
        'description': 'Taste fresh sashimi, grilled tamagoyaki, wagyu skewers, and matcha sweets led by a local food expert.',
        'category': ActivityCategory.FOOD,
        'estimated_cost': 60.00,
        'estimated_duration_minutes': 150,
        'rating': 4.95,
        'image_url': 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'TYO',
        'name': 'Senso-ji Temple & Traditional Asakusa Walk',
        'description': 'Visit Tokyo’s oldest Buddhist temple, wander through the historic Nakamise shopping street, and learn temple rituals.',
        'category': ActivityCategory.CULTURE,
        'estimated_cost': 0.00,
        'estimated_duration_minutes': 90,
        'rating': 4.80,
        'image_url': 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'TYO',
        'name': 'Shibuya Sky 360-Degree Sunset Observatory',
        'description': 'Look out over the iconic Shibuya scramble crossing and Mount Fuji from Tokyo’s premier open-air rooftop deck.',
        'category': ActivityCategory.SIGHTSEEING,
        'estimated_cost': 22.00,
        'estimated_duration_minutes': 75,
        'rating': 4.88,
        'image_url': 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'TYO',
        'name': 'Akihabara VR Gaming & Retro Arcade Quest',
        'description': 'Immerse yourself in Japan’s legendary otaku hub, try virtual reality arenas, and retro arcade game machines.',
        'category': ActivityCategory.ADVENTURE,
        'estimated_cost': 35.00,
        'estimated_duration_minutes': 120,
        'rating': 4.65,
        'image_url': 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'TYO',
        'name': 'Shinjuku Gyoen National Garden Zen Stroll',
        'description': 'Enjoy traditional Japanese tea houses, manicured bonsai groves, and peaceful walking ponds in the heart of Tokyo.',
        'category': ActivityCategory.RELAXATION,
        'estimated_cost': 5.00,
        'estimated_duration_minutes': 90,
        'rating': 4.82,
        'image_url': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
    },

    # Rome (ROM)
    {
        'city_code': 'ROM',
        'name': 'Colosseum & Roman Forum Gladiator Arena Tour',
        'description': 'Skip the line and explore the mighty amphitheater of ancient gladiators and emperors with an archaeologist.',
        'category': ActivityCategory.CULTURE,
        'estimated_cost': 52.00,
        'estimated_duration_minutes': 180,
        'rating': 4.92,
        'image_url': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'ROM',
        'name': 'Trastevere Sunset Pasta Making & Chianti Wine',
        'description': 'Handcraft homemade fettuccine and tiramisu in a cozy Roman kitchen cellar with free-flowing Italian wine.',
        'category': ActivityCategory.FOOD,
        'estimated_cost': 68.00,
        'estimated_duration_minutes': 180,
        'rating': 4.90,
        'image_url': 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'ROM',
        'name': 'Trevi Fountain, Pantheon & Piazza Navona Walk',
        'description': 'Toss a coin in the Trevi Fountain, marvel at the Pantheon’s ancient dome, and taste artisan gelato at Piazza Navona.',
        'category': ActivityCategory.SIGHTSEEING,
        'estimated_cost': 0.00,
        'estimated_duration_minutes': 90,
        'rating': 4.85,
        'image_url': 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'ROM',
        'name': 'Appian Way Ancient Catacombs Electric E-Bike Ride',
        'description': 'Ride electric bikes along cobblestone ancient Roman military roads and explore underground catacomb chambers.',
        'category': ActivityCategory.ADVENTURE,
        'estimated_cost': 45.00,
        'estimated_duration_minutes': 150,
        'rating': 4.70,
        'image_url': 'https://images.unsplash.com/photo-1525874684015-58379d421a52?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'ROM',
        'name': 'Villa Borghese Pines & Lake Rowing Boat',
        'description': 'Rent a wooden rowboat on the tranquil Borghese garden lake and unwind beneath Mediterranean stone pines.',
        'category': ActivityCategory.RELAXATION,
        'estimated_cost': 12.00,
        'estimated_duration_minutes': 75,
        'rating': 4.75,
        'image_url': 'https://images.unsplash.com/photo-1529154036634-a2ea5642b5dd?auto=format&fit=crop&w=800&q=80',
    },

    # New York City (NYC)
    {
        'city_code': 'NYC',
        'name': 'Empire State Building 86th Floor Observatory',
        'description': 'Experience breathtaking 360-degree open-air views of the Manhattan skyline, Central Park, and the Statue of Liberty.',
        'category': ActivityCategory.SIGHTSEEING,
        'estimated_cost': 44.00,
        'estimated_duration_minutes': 90,
        'rating': 4.78,
        'image_url': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'NYC',
        'name': 'Broadway Musical Backstage & Evening Show',
        'description': 'Catch an iconic musical performance in the heart of Times Square theater district.',
        'category': ActivityCategory.CULTURE,
        'estimated_cost': 125.00,
        'estimated_duration_minutes': 180,
        'rating': 4.95,
        'image_url': 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'NYC',
        'name': 'Greenwich Village Food & Artisan Pizza Crawl',
        'description': 'Taste world-class NY-style thin crust pizza, fresh cannoli, and pastrami sandwiches in the historic Village.',
        'category': ActivityCategory.FOOD,
        'estimated_cost': 50.00,
        'estimated_duration_minutes': 120,
        'rating': 4.85,
        'image_url': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'NYC',
        'name': 'Central Park Bicycle Tour & Rollerblade Path',
        'description': 'Pedal past Strawberry Fields, Bethesda Fountain, and the Jacqueline Kennedy Onassis Reservoir.',
        'category': ActivityCategory.ADVENTURE,
        'estimated_cost': 28.00,
        'estimated_duration_minutes': 120,
        'rating': 4.68,
        'image_url': 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'NYC',
        'name': 'High Line Park Elevated Garden Walk',
        'description': 'Stroll along a revitalized historic freight rail line transformed into an urban oasis above Chelsea.',
        'category': ActivityCategory.RELAXATION,
        'estimated_cost': 0.00,
        'estimated_duration_minutes': 75,
        'rating': 4.80,
        'image_url': 'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80',
    },

    # Bali (DPS)
    {
        'city_code': 'DPS',
        'name': 'Mount Batur Sunrise Active Volcano Trek',
        'description': 'Hike up Mount Batur before dawn to witness a stunning sunrise above the clouds accompanied by volcano breakfast.',
        'category': ActivityCategory.ADVENTURE,
        'estimated_cost': 45.00,
        'estimated_duration_minutes': 300,
        'rating': 4.94,
        'image_url': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'DPS',
        'name': 'Ubud Sacred Monkey Forest & Water Palace',
        'description': 'Walk amidst ancient moss-covered jungle temples, lotus ponds, and hundreds of Balinese long-tailed macaques.',
        'category': ActivityCategory.CULTURE,
        'estimated_cost': 10.00,
        'estimated_duration_minutes': 120,
        'rating': 4.70,
        'image_url': 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'DPS',
        'name': 'Traditional Balinese Cooking Class in Organic Farm',
        'description': 'Pick organic ingredients in local village gardens and cook spicy rendang, sate lilit, and sambal matah.',
        'category': ActivityCategory.FOOD,
        'estimated_cost': 35.00,
        'estimated_duration_minutes': 210,
        'rating': 4.92,
        'image_url': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'DPS',
        'name': 'Tanah Lot Sunset Temple Photography Excursion',
        'description': 'Watch dramatic Indian Ocean waves crash against the iconic offshore rock temple as the sun dips below the horizon.',
        'category': ActivityCategory.SIGHTSEEING,
        'estimated_cost': 15.00,
        'estimated_duration_minutes': 120,
        'rating': 4.82,
        'image_url': 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'DPS',
        'name': 'Seminyak Beachfront Flower Spa & Aromatherapy',
        'description': 'Unwind with traditional Balinese herbal oil massage, frangipani flower bath, and soothing sound therapy.',
        'category': ActivityCategory.RELAXATION,
        'estimated_cost': 32.00,
        'estimated_duration_minutes': 90,
        'rating': 4.88,
        'image_url': 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80',
    },

    # Barcelona (BCN)
    {
        'city_code': 'BCN',
        'name': 'Sagrada Família Fast-Track Tower & Architecture Tour',
        'description': 'Marvel at Antoni Gaudí’s masterpiece, rainbow stained glass windows, and ascend the Nativity facade tower.',
        'category': ActivityCategory.CULTURE,
        'estimated_cost': 38.00,
        'estimated_duration_minutes': 120,
        'rating': 4.95,
        'image_url': 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'BCN',
        'name': 'Park Güell Mosaic Serpent Bench & Panoramic Vista',
        'description': 'Explore Gaudí’s colorful hilltop park, gingerbread gatehouses, and sweeping Mediterranean city views.',
        'category': ActivityCategory.SIGHTSEEING,
        'estimated_cost': 18.00,
        'estimated_duration_minutes': 90,
        'rating': 4.80,
        'image_url': 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'BCN',
        'name': 'Gothic Quarter Tapas Crawl & Sangria Pairing',
        'description': 'Taste Iberian ham, patatas bravas, pimientos de padrón, and chilled sangria in medieval subterranean taverns.',
        'category': ActivityCategory.FOOD,
        'estimated_cost': 48.00,
        'estimated_duration_minutes': 150,
        'rating': 4.88,
        'image_url': 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'BCN',
        'name': 'Barceloneta Sunrise Paddleboarding & Swim',
        'description': 'Stand-up paddleboard across the calm Mediterranean sunrise waters right off Barceloneta beach.',
        'category': ActivityCategory.ADVENTURE,
        'estimated_cost': 30.00,
        'estimated_duration_minutes': 90,
        'rating': 4.65,
        'image_url': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    },
    {
        'city_code': 'BCN',
        'name': 'Ciutadella Park Siesta & Rowboat Lake Promenade',
        'description': 'Relax beneath palm trees by the Cascada Monumental fountain and enjoy a leisurely afternoon picnic.',
        'category': ActivityCategory.RELAXATION,
        'estimated_cost': 10.00,
        'estimated_duration_minutes': 60,
        'rating': 4.70,
        'image_url': 'https://images.unsplash.com/photo-1511527661048-7fe73d85e9a4?auto=format&fit=crop&w=800&q=80',
    },
]


def seed_activities_if_empty():
    seed_destinations_if_empty()
    if Activity.objects.count() == 0:
        for item in CURATED_ACTIVITIES:
            try:
                dest = Destination.objects.get(city_code=item['city_code'])
                Activity.objects.get_or_create(
                    destination=dest,
                    name=item['name'],
                    defaults={
                        'description': item['description'],
                        'category': item['category'],
                        'estimated_cost': item['estimated_cost'],
                        'estimated_duration_minutes': item['estimated_duration_minutes'],
                        'rating': item['rating'],
                        'image_url': item['image_url'],
                    }
                )
            except Destination.DoesNotExist:
                continue


class ActivityListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ActivitySerializer

    def get_queryset(self):
        seed_activities_if_empty()
        queryset = Activity.objects.select_related('destination').all()

        # Destination filter (id, city_code, or destination name)
        dest_param = self.request.query_params.get('destination') or self.request.query_params.get('city')
        if dest_param:
            if str(dest_param).isdigit():
                queryset = queryset.filter(destination_id=int(dest_param))
            else:
                queryset = queryset.filter(
                    Q(destination__city_code__iexact=dest_param) |
                    Q(destination__name__iexact=dest_param) |
                    Q(destination__name__icontains=dest_param)
                )

        # Keyword search
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(category__icontains=search) |
                Q(destination__name__icontains=search) |
                Q(destination__country__icontains=search)
            )

        # Category filter
        category = self.request.query_params.get('category')
        if category and category.upper() != 'ALL':
            queryset = queryset.filter(category__iexact=category)

        # Cost range filters
        min_cost = self.request.query_params.get('min_cost')
        max_cost = self.request.query_params.get('max_cost')
        if min_cost is not None and min_cost != '':
            try:
                queryset = queryset.filter(estimated_cost__gte=float(min_cost))
            except ValueError:
                pass
        if max_cost is not None and max_cost != '':
            try:
                queryset = queryset.filter(estimated_cost__lte=float(max_cost))
            except ValueError:
                pass

        # Duration range filters
        min_duration = self.request.query_params.get('min_duration')
        max_duration = self.request.query_params.get('max_duration')
        if min_duration is not None and min_duration != '':
            try:
                queryset = queryset.filter(estimated_duration_minutes__gte=int(min_duration))
            except ValueError:
                pass
        if max_duration is not None and max_duration != '':
            try:
                queryset = queryset.filter(estimated_duration_minutes__lte=int(max_duration))
            except ValueError:
                pass

        return queryset


class ActivityDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = ActivitySerializer
    queryset = Activity.objects.select_related('destination').all()
