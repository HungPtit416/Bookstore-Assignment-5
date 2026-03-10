from django.contrib import admin
from .models import Staff

@admin.register(Staff)
class StaffAdmin(admin.ModelAdmin):
    list_display = ['id', 'email', 'first_name', 'last_name', 'role', 'is_active', 'created_at']
    list_filter = ['is_active', 'role', 'created_at']
    search_fields = ['email', 'first_name', 'last_name']
