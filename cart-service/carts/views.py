from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from .models import Cart, CartItem
from .serializers import CartSerializer, CartItemSerializer, CartItemCreateSerializer
import requests
from django.conf import settings

class CartViewSet(viewsets.ModelViewSet):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer

    @action(detail=False, methods=['get'], url_path='customer/(?P<customer_id>[^/.]+)')
    def get_customer_cart(self, request, customer_id=None):
        """Get or create cart for a customer"""
        cart, created = Cart.objects.get_or_create(customer_id=customer_id)
        serializer = self.get_serializer(cart)
        return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['POST'])
def add_to_cart(request):
    """Add item to cart"""
    serializer = CartItemCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    customer_id = serializer.validated_data['customer_id']
    book_id = serializer.validated_data['book_id']
    quantity = serializer.validated_data['quantity']
    
    # Get or create cart for customer
    cart, created = Cart.objects.get_or_create(customer_id=customer_id)
    
    # Fetch book details from book service
    try:
        book_service_url = f"{settings.BOOK_SERVICE_URL}/api/books/{book_id}/"
        response = requests.get(book_service_url, timeout=5)
        
        if response.status_code != 200:
            return Response({
                'error': 'Book not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        book_data = response.json()
        price = book_data['price']
        
        # Check if item already exists in cart
        cart_item, item_created = CartItem.objects.get_or_create(
            cart=cart,
            book_id=book_id,
            defaults={'quantity': quantity, 'price': price}
        )
        
        if not item_created:
            # Update quantity if item already exists
            cart_item.quantity += quantity
            cart_item.save()
        
        return Response({
            'message': 'Item added to cart successfully',
            'cart_item': CartItemSerializer(cart_item).data,
            'cart': CartSerializer(cart).data
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({
            'error': f'Unable to add item to cart: {str(e)}'
        }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

@api_view(['PUT'])
def update_cart_item(request, item_id):
    """Update cart item quantity"""
    try:
        cart_item = CartItem.objects.get(id=item_id)
        quantity = request.data.get('quantity', 1)
        
        if quantity <= 0:
            cart_item.delete()
            return Response({
                'message': 'Item removed from cart'
            }, status=status.HTTP_200_OK)
        
        cart_item.quantity = quantity
        cart_item.save()
        
        return Response({
            'message': 'Cart item updated successfully',
            'cart_item': CartItemSerializer(cart_item).data
        }, status=status.HTTP_200_OK)
        
    except CartItem.DoesNotExist:
        return Response({
            'error': 'Cart item not found'
        }, status=status.HTTP_404_NOT_FOUND)

@api_view(['DELETE'])
def remove_from_cart(request, item_id):
    """Remove item from cart"""
    try:
        cart_item = CartItem.objects.get(id=item_id)
        cart_item.delete()
        
        return Response({
            'message': 'Item removed from cart successfully'
        }, status=status.HTTP_200_OK)
        
    except CartItem.DoesNotExist:
        return Response({
            'error': 'Cart item not found'
        }, status=status.HTTP_404_NOT_FOUND)

@api_view(['DELETE'])
def clear_cart(request, customer_id):
    """Clear all items from cart"""
    try:
        cart = Cart.objects.get(customer_id=customer_id)
        cart.items.all().delete()
        
        return Response({
            'message': 'Cart cleared successfully'
        }, status=status.HTTP_200_OK)
        
    except Cart.DoesNotExist:
        return Response({
            'error': 'Cart not found'
        }, status=status.HTTP_404_NOT_FOUND)
