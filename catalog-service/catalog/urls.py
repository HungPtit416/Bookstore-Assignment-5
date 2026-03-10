from django.urls import path
from .views import CatalogView, CatalogSearchView, CatalogDetailView

urlpatterns = [
    path('catalog/', CatalogView.as_view(), name='catalog'),
    path('catalog/search/', CatalogSearchView.as_view(), name='catalog-search'),
    path('catalog/<int:book_id>/', CatalogDetailView.as_view(), name='catalog-detail'),
]
