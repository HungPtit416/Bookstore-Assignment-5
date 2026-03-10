from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from .models import Order, OrderItem
from .serializers import OrderSerializer, OrderCreateSerializer
import requests
from django.conf import settings
from decimal import Decimal

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    def create(self, request, *args, **kwargs):
        """Create order from cart, trigger payment and shipping"""
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        customer_id = serializer.validated_data['customer_id']
        shipping_address = serializer.validated_data['shipping_address']
        payment_method = serializer.validated_data['payment_method']
        shipping_method = serializer.validated_data['shipping_method']
        
        try:
            # Fetch cart from cart service
            cart_url = f"{settings.CART_SERVICE_URL}/api/carts/customer/{customer_id}/"
            cart_response = requests.get(cart_url, timeout=5)
            
            if cart_response.status_code != 200:
                return Response({
                    'error': 'Unable to fetch cart'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            cart_data = cart_response.json()
            
            if not cart_data.get('items'):
                return Response({
                    'error': 'Cart is empty'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Create order
            order = Order.objects.create(
                customer_id=customer_id,
                total_amount=Decimal(str(cart_data['total'])),
                shipping_address=shipping_address,
                payment_method=payment_method,
                shipping_method=shipping_method,
                status='pending'
            )
            
            # Create order items from cart items
            for cart_item in cart_data['items']:
                OrderItem.objects.create(
                    order=order,
                    book_id=cart_item['book_id'],
                    quantity=cart_item['quantity'],
                    price=Decimal(str(cart_item['price'])),
                    subtotal=Decimal(str(cart_item['subtotal']))
                )
                
                # Decrease book stock quantity
                try:
                    book_url = f"{settings.BOOK_SERVICE_URL}/api/books/{cart_item['book_id']}/"
                    book_response = requests.get(book_url, timeout=5)
                    if book_response.status_code == 200:
                        book_data = book_response.json()
                        new_stock = book_data.get('stock_quantity', 0) - cart_item['quantity']
                        if new_stock < 0:
                            new_stock = 0
                        
                        # Update book stock
                        requests.patch(book_url, json={'stock_quantity': new_stock}, timeout=5)
                except Exception as e:
                    print(f"Failed to update stock for book {cart_item['book_id']}: {str(e)}")
            
            # Trigger payment
            payment_data = {
                'order_id': order.id,
                'customer_id': customer_id,
                'amount': float(order.total_amount),
                'payment_method': payment_method
            }
            
            try:
                payment_url = f"{settings.PAY_SERVICE_URL}/api/payments/"
                payment_response = requests.post(payment_url, json=payment_data, timeout=5)
                
                if payment_response.status_code == 201:
                    payment_result = payment_response.json()
                    order.payment_id = payment_result.get('id')
                    order.status = 'confirmed'
                    order.save()
            except Exception as e:
                pass  # Continue even if payment fails
            
            # Trigger shipping
            shipping_data = {
                'order_id': order.id,
                'customer_id': customer_id,
                'shipping_address': shipping_address,
                'shipping_method': shipping_method
            }
            
            try:
                ship_url = f"{settings.SHIP_SERVICE_URL}/api/shipments/"
                ship_response = requests.post(ship_url, json=shipping_data, timeout=5)
                
                if ship_response.status_code == 201:
                    ship_result = ship_response.json()
                    order.shipment_id = ship_result.get('id')
                    order.save()
            except Exception as e:
                pass  # Continue even if shipping fails
            
            # Clear cart
            try:
                import logging
                logger = logging.getLogger(__name__)
                clear_cart_url = f"{settings.CART_SERVICE_URL}/api/clear/{customer_id}/"
                logger.info(f"Attempting to clear cart for customer {customer_id} at {clear_cart_url}")
                clear_response = requests.delete(clear_cart_url, timeout=5)
                logger.info(f"Clear cart response: {clear_response.status_code} - {clear_response.text}")
                if clear_response.status_code == 200:
                    logger.info(f"Cart cleared successfully for customer {customer_id}")
                else:
                    logger.warning(f"Failed to clear cart: {clear_response.status_code}")
            except Exception as e:
                import logging
                logger = logging.getLogger(__name__)
                logger.error(f"Error clearing cart: {str(e)}")
            
            return Response(
                OrderSerializer(order).data,
                status=status.HTTP_201_CREATED
            )
            
        except Exception as e:
            return Response({
                'error': f'Unable to create order: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'], url_path='customer/(?P<customer_id>[^/.]+)')
    def get_customer_orders(self, request, customer_id=None):
        """Get all orders for a customer"""
        orders = Order.objects.filter(customer_id=customer_id)
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
