from django.urls import path, re_path
from .views import ProxyView, HealthCheckView

urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='health'),
    re_path(r'^(?P<service>[\w-]+)/(?P<path>.*)$', ProxyView.as_view(), name='proxy'),
    re_path(r'^(?P<service>[\w-]+)/$', ProxyView.as_view(), name='proxy-base'),
]
