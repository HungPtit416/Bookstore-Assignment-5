from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CartViewSet, add_to_cart, update_cart_item, remove_from_cart, clear_cart

router = DefaultRouter()
router.register(r'carts', CartViewSet, basename='cart')

urlpatterns = [
    path('', include(router.urls)),
    # Use 'items/' instead of 'carts/items/' to avoid router conflict
    path('items/', add_to_cart, name='add-to-cart'),
    path('items/<int:item_id>/', update_cart_item, name='update-cart-item'),
    path('items/<int:item_id>/remove/', remove_from_cart, name='remove-from-cart'),
    path('clear/<int:customer_id>/', clear_cart, name='clear-cart'),
]
