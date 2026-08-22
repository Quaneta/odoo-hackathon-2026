from django.core.management.base import BaseCommand
from apps.destinations.models import Destination


class Command(BaseCommand):
    help = 'Seeds initial city destinations across Asia, Europe, North America, and Oceania'

    def handle(self, *args, **options):
        cities_data = [
            {
                'name': 'Tokyo',
                'country': 'Japan',
                'region': 'Asia',
                'city_code': 'TYO',
                'description': 'Japan’s bustling capital, mixing ultra-modern skyscrapers with historic temples.',
                'cost_index': 5,
                'popularity': 95,
                'latitude': 35.6762,
                'longitude': 139.6503,
                'image_url': 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26'
            },
            {
                'name': 'Kyoto',
                'country': 'Japan',
                'region': 'Asia',
                'city_code': 'UKY',
                'description': 'Famous for classical Buddhist temples, gardens, imperial palaces, and traditional wooden houses.',
                'cost_index': 3,
                'popularity': 88,
                'latitude': 35.0116,
                'longitude': 135.7681,
                'image_url': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e'
            },
            {
                'name': 'Bangkok',
                'country': 'Thailand',
                'region': 'Asia',
                'city_code': 'BKK',
                'description': 'Thailand’s capital, known for ornate shrines, vibrant street life, and food markets.',
                'cost_index': 2,
                'popularity': 90,
                'latitude': 13.7563,
                'longitude': 100.5018,
                'image_url': 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'
            },
            {
                'name': 'Paris',
                'country': 'France',
                'region': 'Europe',
                'city_code': 'PAR',
                'description': 'France’s capital, a global center for art, fashion, gastronomy, and culture.',
                'cost_index': 5,
                'popularity': 98,
                'latitude': 48.8566,
                'longitude': 2.3522,
                'image_url': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34'
            },
            {
                'name': 'Rome',
                'country': 'Italy',
                'region': 'Europe',
                'city_code': 'ROM',
                'description': 'Italy’s sprawling capital, renowned for nearly 3,000 years of globally influential art, architecture, and culture.',
                'cost_index': 3,
                'popularity': 92,
                'latitude': 41.9028,
                'longitude': 12.4964,
                'image_url': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'
            },
            {
                'name': 'Prague',
                'country': 'Czech Republic',
                'region': 'Europe',
                'city_code': 'PRG',
                'description': 'Capital city of the Czech Republic, bisected by the Vltava River and known for its Old Town Square.',
                'cost_index': 2,
                'popularity': 78,
                'latitude': 50.0755,
                'longitude': 14.4378,
                'image_url': 'https://images.unsplash.com/photo-1541849546-216549ae216d'
            },
            {
                'name': 'New York',
                'country': 'United States',
                'region': 'North America',
                'city_code': 'NYC',
                'description': 'Global hub for culture, finance, media, and entertainment with iconic sights like Times Square and Central Park.',
                'cost_index': 5,
                'popularity': 96,
                'latitude': 40.7128,
                'longitude': -74.0060,
                'image_url': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9'
            },
            {
                'name': 'Vancouver',
                'country': 'Canada',
                'region': 'North America',
                'city_code': 'YVR',
                'description': 'Bustling west coast seaport in British Columbia, among Canada’s densest, most ethnically diverse cities.',
                'cost_index': 4,
                'popularity': 82,
                'latitude': 49.2827,
                'longitude': -123.1207,
                'image_url': 'https://images.unsplash.com/photo-1559511260-66a654ae982a'
            },
            {
                'name': 'Sydney',
                'country': 'Australia',
                'region': 'Oceania',
                'city_code': 'SYD',
                'description': 'Capital of New South Wales and one of Australia’s largest cities, best known for its harbourfront Opera House.',
                'cost_index': 4,
                'popularity': 87,
                'latitude': -33.8688,
                'longitude': 151.2093,
                'image_url': 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9'
            }
        ]

        created_count = 0
        updated_count = 0

        for city_item in cities_data:
            obj, created = Destination.objects.update_or_create(
                city_code=city_item['city_code'],
                defaults=city_item
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully seeded cities. Created: {created_count}, Updated: {updated_count}"
            )
        )
