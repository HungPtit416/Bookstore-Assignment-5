from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import requests
from django.conf import settings

class CatalogView(APIView):
    """
    Catalog view that fetches books from book-service
    Acts as an aggregator/proxy with potential caching
    """
    
    def get(self, request):
        """Browse catalog - fetch all books from book-service"""
        try:
            book_service_url = f"{settings.BOOK_SERVICE_URL}/api/books/"
            response = requests.get(book_service_url, timeout=5)
            
            if response.status_code == 200:
                return Response({
                    'catalog': response.json(),
                    'count': len(response.json())
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Unable to fetch catalog from book service'
                }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        except Exception as e:
            return Response({
                'error': f'Book service unavailable: {str(e)}'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

class CatalogSearchView(APIView):
    """Search books in catalog"""
    
    def get(self, request):
        """Search books by query parameter"""
        query = request.query_params.get('q', '')
        category = request.query_params.get('category', '')
        
        try:
            book_service_url = f"{settings.BOOK_SERVICE_URL}/api/books/"
            
            if query:
                book_service_url = f"{settings.BOOK_SERVICE_URL}/api/books/search/?q={query}"
            elif category:
                book_service_url = f"{settings.BOOK_SERVICE_URL}/api/books/by_category/?category={category}"
            
            response = requests.get(book_service_url, timeout=5)
            
            if response.status_code == 200:
                return Response({
                    'results': response.json(),
                    'count': len(response.json())
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Unable to search catalog'
                }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        except Exception as e:
            return Response({
                'error': f'Search service unavailable: {str(e)}'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

class CatalogDetailView(APIView):
    """Get specific book details"""
    
    def get(self, request, book_id):
        """Get book details by ID"""
        try:
            book_service_url = f"{settings.BOOK_SERVICE_URL}/api/books/{book_id}/"
            response = requests.get(book_service_url, timeout=5)
            
            if response.status_code == 200:
                return Response(response.json(), status=status.HTTP_200_OK)
            elif response.status_code == 404:
                return Response({
                    'error': 'Book not found'
                }, status=status.HTTP_404_NOT_FOUND)
            else:
                return Response({
                    'error': 'Unable to fetch book details'
                }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        except Exception as e:
            return Response({
                'error': f'Book service unavailable: {str(e)}'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
