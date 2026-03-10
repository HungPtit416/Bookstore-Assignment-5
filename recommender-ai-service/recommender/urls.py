from django.urls import path
from .views import RecommendationView, TrendingBooksView

urlpatterns = [
    path('recommendations/<int:customer_id>/', RecommendationView.as_view(), name='recommendations'),
    path('recommendations/trending/', TrendingBooksView.as_view(), name='trending'),
]
