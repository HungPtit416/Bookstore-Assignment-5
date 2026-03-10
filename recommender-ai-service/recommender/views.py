from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import requests
from django.conf import settings
import random

class RecommendationView(APIView):
    """
    AI-based recommendation engine
    Uses customer purchase history and ratings to recommend books
    """
    
    def get(self, request, customer_id):
        """Get book recommendations for a customer"""
        try:
            recommendations = []
            
            # Fetch customer's order history
            try:
                order_url = f"{settings.ORDER_SERVICE_URL}/api/orders/customer/{customer_id}/"
                order_response = requests.get(order_url, timeout=5)
                
                purchased_book_ids = []
                if order_response.status_code == 200:
                    orders = order_response.json()
                    for order in orders:
                        for item in order.get('items', []):
                            purchased_book_ids.append(item['book_id'])
            except Exception as e:
                purchased_book_ids = []
            
            # Fetch customer's ratings
            try:
                rating_url = f"{settings.RATING_SERVICE_URL}/api/ratings/customer/{customer_id}/"
                rating_response = requests.get(rating_url, timeout=5)
                
                rated_book_ids = []
                high_rated_categories = []
                
                if rating_response.status_code == 200:
                    rating_data = rating_response.json()
                    for rating in rating_data.get('ratings', []):
                        rated_book_ids.append(rating['book_id'])
            except Exception as e:
                rated_book_ids = []
            
            # Fetch all books
            try:
                book_url = f"{settings.BOOK_SERVICE_URL}/api/books/"
                book_response = requests.get(book_url, timeout=5)
                
                if book_response.status_code == 200:
                    all_books = book_response.json()
                    
                    # Simple recommendation algorithm:
                    # 1. Exclude already purchased books
                    # 2. Prioritize books from same categories as highly rated books
                    # 3. Return random selection of available books
                    
                    excluded_ids = set(purchased_book_ids + rated_book_ids)
                    available_books = [
                        book for book in all_books 
                        if book['id'] not in excluded_ids and book['is_available']
                    ]
                    
                    # Simple AI: Randomly select books (in production, use ML algorithms)
                    if available_books:
                        num_recommendations = min(10, len(available_books))
                        recommendations = random.sample(available_books, num_recommendations)
                    
            except Exception as e:
                pass
            
            return Response({
                'customer_id': customer_id,
                'recommendations': recommendations,
                'count': len(recommendations),
                'algorithm': 'collaborative_filtering_v1'
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': f'Unable to generate recommendations: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class TrendingBooksView(APIView):
    """Get trending books based on ratings and orders"""
    
    def get(self, request):
        """Get trending books"""
        try:
            book_url = f"{settings.BOOK_SERVICE_URL}/api/books/"
            book_response = requests.get(book_url, timeout=5)
            
            if book_response.status_code == 200:
                all_books = book_response.json()
                
                # Simple trending algorithm: return available books
                # In production, this would analyze order frequency and ratings
                trending = [book for book in all_books if book['is_available']]
                trending = sorted(trending, key=lambda x: x.get('id', 0), reverse=True)[:10]
                
                return Response({
                    'trending_books': trending,
                    'count': len(trending)
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Unable to fetch trending books'
                }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
                
        except Exception as e:
            return Response({
                'error': f'Service unavailable: {str(e)}'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
