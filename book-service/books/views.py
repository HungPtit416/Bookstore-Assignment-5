from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Book
from .serializers import BookSerializer, BookCreateSerializer
from django.db.models import Q

class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'author', 'isbn', 'category']
    ordering_fields = ['title', 'price', 'created_at']

    def get_serializer_class(self):
        if self.action == 'create':
            return BookCreateSerializer
        return BookSerializer

    @action(detail=False, methods=['get'])
    def search(self, request):
        """Search books by title, author, or ISBN"""
        query = request.query_params.get('q', '')
        if query:
            books = Book.objects.filter(
                Q(title__icontains=query) | 
                Q(author__icontains=query) | 
                Q(isbn__icontains=query) |
                Q(category__icontains=query)
            )
        else:
            books = Book.objects.all()
        
        serializer = self.get_serializer(books, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def update_stock(self, request, pk=None):
        """Update book stock quantity"""
        book = self.get_object()
        quantity = request.data.get('quantity', 0)
        
        try:
            quantity = int(quantity)
            book.stock_quantity += quantity
            book.is_available = book.stock_quantity > 0
            book.save()
            
            return Response({
                'message': 'Stock updated successfully',
                'new_stock': book.stock_quantity
            }, status=status.HTTP_200_OK)
        except ValueError:
            return Response({
                'error': 'Invalid quantity value'
            }, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """Get books by category"""
        category = request.query_params.get('category', '')
        if category:
            books = Book.objects.filter(category__iexact=category)
        else:
            books = Book.objects.all()
        
        serializer = self.get_serializer(books, many=True)
        return Response(serializer.data)
