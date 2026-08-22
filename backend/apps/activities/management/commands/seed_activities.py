from django.core.management.base import BaseCommand
from apps.destinations.models import Destination
from apps.activities.models import Activity, ActivityCategory


class Command(BaseCommand):
    help = 'Seeds initial activities across M4 destinations idempotently'

    def handle(self, *args, **options):
        # Fetch existing M4 destinations
        destinations = {d.city_code: d for d in Destination.objects.all()}

        if not destinations:
            self.stdout.write(
                self.style.ERROR("No destinations found. Please run 'python manage.py seed_cities' first.")
            )
            return

        activities_data = [
            # Tokyo (TYO)
            {
                'city_code': 'TYO',
                'name': 'Senso-ji Temple & Asakusa Walking Tour',
                'description': 'Explore Tokyo’s oldest temple and stroll through Nakamise shopping street for traditional snacks.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 0.00,
                'estimated_duration_minutes': 120,
                'rating': 4.8,
                'image_url': 'https://images.unsplash.com/photo-1542051841857-5f90071e7989'
            },
            {
                'city_code': 'TYO',
                'name': 'Shibuya Crossing & Hachiko Statue',
                'description': 'Experience the world’s busiest pedestrian crossing and pay respects to the loyal Hachiko statue.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 0.00,
                'estimated_duration_minutes': 45,
                'rating': 4.7,
                'image_url': 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26'
            },
            {
                'city_code': 'TYO',
                'name': 'Tsukiji Outer Market Food Tasting',
                'description': 'Sample fresh sushi, tamagoyaki, and Japanese street food delicacies in the famous market district.',
                'category': ActivityCategory.FOOD,
                'estimated_cost': 35.00,
                'estimated_duration_minutes': 90,
                'rating': 4.9,
                'image_url': 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c'
            },
            {
                'city_code': 'TYO',
                'name': 'Mount Fuji Day Tour & Lake Kawaguchi',
                'description': 'Scenic day trip from Tokyo to Japan’s iconic peak with lake cruising and cable car rides.',
                'category': ActivityCategory.ADVENTURE,
                'estimated_cost': 120.00,
                'estimated_duration_minutes': 480,
                'rating': 4.85,
                'image_url': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e'
            },

            # Kyoto (UKY)
            {
                'city_code': 'UKY',
                'name': 'Fushimi Inari Taisha Red Gates Walk',
                'description': 'Hike through thousands of vermilion torii gates winding up Mount Inari.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 0.00,
                'estimated_duration_minutes': 150,
                'rating': 4.9,
                'image_url': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e'
            },
            {
                'city_code': 'UKY',
                'name': 'Arashiyama Bamboo Grove & Monkey Park',
                'description': 'Wander through towering green bamboo stalks and visit wild macaques with hilltop Kyoto views.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 6.00,
                'estimated_duration_minutes': 120,
                'rating': 4.75,
                'image_url': 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26'
            },
            {
                'city_code': 'UKY',
                'name': 'Traditional Tea Ceremony Experience',
                'description': 'Learn the art of preparing ceremonial matcha tea led by a licensed tea master in Gion.',
                'category': ActivityCategory.FOOD,
                'estimated_cost': 45.00,
                'estimated_duration_minutes': 60,
                'rating': 4.8,
                'image_url': 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c'
            },

            # Bangkok (BKK)
            {
                'city_code': 'BKK',
                'name': 'Grand Palace & Wat Phra Kaew Tour',
                'description': 'Marvel at the breathtaking Emerald Buddha and gold-plated royal architecture.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 15.00,
                'estimated_duration_minutes': 180,
                'rating': 4.8,
                'image_url': 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'
            },
            {
                'city_code': 'BKK',
                'name': 'Chao Phraya River Dinner Cruise',
                'description': 'Enjoy Thai buffet cuisine while gliding past illuminated riverside temples and palaces.',
                'category': ActivityCategory.FOOD,
                'estimated_cost': 40.00,
                'estimated_duration_minutes': 150,
                'rating': 4.7,
                'image_url': 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'
            },
            {
                'city_code': 'BKK',
                'name': 'Damnoen Saduak Floating Market Trip',
                'description': 'Ride longtail boats through colorful canals lined with vendors selling fresh tropical fruit.',
                'category': ActivityCategory.SHOPPING,
                'estimated_cost': 22.00,
                'estimated_duration_minutes': 240,
                'rating': 4.5,
                'image_url': 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'
            },

            # Paris (PAR)
            {
                'city_code': 'PAR',
                'name': 'Eiffel Tower Summit Access & Seine Cruise',
                'description': 'Ascend the iconic tower for panoramic city views followed by a romantic riverboat cruise.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 65.00,
                'estimated_duration_minutes': 180,
                'rating': 4.9,
                'image_url': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34'
            },
            {
                'city_code': 'PAR',
                'name': 'Louvre Museum Timed Entry Guided Tour',
                'description': 'View world-renowned masterpieces including Mona Lisa and Venus de Milo with an expert art historian.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 75.00,
                'estimated_duration_minutes': 210,
                'rating': 4.85,
                'image_url': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34'
            },
            {
                'city_code': 'PAR',
                'name': 'Montmartre Pastry & Bakery Tasting',
                'description': 'Stroll bohemian cobblestone streets while tasting fresh croissants, macarons, and artisanal cheeses.',
                'category': ActivityCategory.FOOD,
                'estimated_cost': 50.00,
                'estimated_duration_minutes': 120,
                'rating': 4.8,
                'image_url': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34'
            },

            # Rome (ROM)
            {
                'city_code': 'ROM',
                'name': 'Colosseum & Roman Forum Priority Tour',
                'description': 'Skip-the-line access to ancient Rome’s greatest amphitheater and political heart.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 55.00,
                'estimated_duration_minutes': 180,
                'rating': 4.9,
                'image_url': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'
            },
            {
                'city_code': 'ROM',
                'name': 'Vatican Museums & Sistine Chapel Tour',
                'description': 'Behold Michelangelo’s ceiling frescoes and centuries of papal art collections.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 70.00,
                'estimated_duration_minutes': 210,
                'rating': 4.88,
                'image_url': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'
            },
            {
                'city_code': 'ROM',
                'name': 'Authentic Pasta & Gelato Making Class',
                'description': 'Hands-on culinary workshop crafting fresh fettuccine and creamy Italian gelato.',
                'category': ActivityCategory.FOOD,
                'estimated_cost': 85.00,
                'estimated_duration_minutes': 180,
                'rating': 4.95,
                'image_url': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'
            },

            # New York (NYC)
            {
                'city_code': 'NYC',
                'name': 'Statue of Liberty & Ellis Island Ferry',
                'description': 'Ferry cruise to Lady Liberty with immigration museum audio tour.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 25.00,
                'estimated_duration_minutes': 240,
                'rating': 4.75,
                'image_url': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9'
            },
            {
                'city_code': 'NYC',
                'name': 'Broadway Musical Ticket & Backstage View',
                'description': 'Experience world-class live theater performance in the heart of Manhattan.',
                'category': ActivityCategory.OTHER,
                'estimated_cost': 145.00,
                'estimated_duration_minutes': 180,
                'rating': 4.9,
                'image_url': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9'
            },
            {
                'city_code': 'NYC',
                'name': 'Central Park Bicycle Rental',
                'description': 'Pedal through scenic park paths, Strawberry Fields, and Bethesda Terrace.',
                'category': ActivityCategory.ADVENTURE,
                'estimated_cost': 18.00,
                'estimated_duration_minutes': 120,
                'rating': 4.65,
                'image_url': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9'
            },

            # Sydney (SYD)
            {
                'city_code': 'SYD',
                'name': 'Sydney Opera House Guided Architectural Tour',
                'description': 'Go behind the scenes of the famous sails to learn about its design and acoustic secrets.',
                'category': ActivityCategory.SIGHTSEEING,
                'estimated_cost': 30.00,
                'estimated_duration_minutes': 60,
                'rating': 4.8,
                'image_url': 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9'
            },
            {
                'city_code': 'SYD',
                'name': 'Bondi to Coogee Coastal Cliff Walk',
                'description': 'Breathtaking 6km coastal walk connecting ocean beaches, parks, and cliffside cafes.',
                'category': ActivityCategory.ADVENTURE,
                'estimated_cost': 0.00,
                'estimated_duration_minutes': 150,
                'rating': 4.9,
                'image_url': 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9'
            }
        ]

        created_count = 0
        updated_count = 0

        for item in activities_data:
            city_code = item.pop('city_code')
            destination = destinations.get(city_code)
            if not destination:
                continue

            obj, created = Activity.objects.update_or_create(
                destination=destination,
                name=item['name'],
                defaults=item
            )

            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully seeded activities. Created: {created_count}, Updated: {updated_count}"
            )
        )
