from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from .models import Rating
from .serializers import RatingSerializer, RatingCreateSerializer
from django.db.models import Avg, Count

class RatingViewSet(viewsets.ModelViewSet):
    queryset = Rating.objects.all()
    serializer_class = RatingSerializer

    def create(self, request, *args, **kwargs):
        """Create or update a rating"""
        serializer = RatingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        book_id = serializer.validated_data['book_id']
        customer_id = serializer.validated_data['customer_id']
        rating_value = serializer.validated_data['rating']
        comment = serializer.validated_data.get('comment', '')
        
        # Create or update rating
        rating, created = Rating.objects.update_or_create(
            book_id=book_id,
            customer_id=customer_id,
            defaults={
                'rating': rating_value,
                'comment': comment
            }
        )
        
        return Response(
            RatingSerializer(rating).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )

    @action(detail=False, methods=['get'], url_path='book/(?P<book_id>[^/.]+)')
    def get_book_ratings(self, request, book_id=None):
        """Get all ratings for a specific book with statistics"""
        ratings = Rating.objects.filter(book_id=book_id)
        
        stats = ratings.aggregate(
            average_rating=Avg('rating'),
            total_ratings=Count('id')
        )
        
        serializer = self.get_serializer(ratings, many=True)
        
        return Response({
            'book_id': book_id,
            'average_rating': round(stats['average_rating'], 2) if stats['average_rating'] else 0,
            'total_ratings': stats['total_ratings'],
            'ratings': serializer.data
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='customer/(?P<customer_id>[^/.]+)')
    def get_customer_ratings(self, request, customer_id=None):
        """Get all ratings by a specific customer"""
        ratings = Rating.objects.filter(customer_id=customer_id)
        serializer = self.get_serializer(ratings, many=True)
        
        return Response({
            'customer_id': customer_id,
            'total_ratings': ratings.count(),
            'ratings': serializer.data
        }, status=status.HTTP_200_OK)
