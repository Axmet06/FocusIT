from django.contrib import admin
from .models import (
    UserProfile, Course, Lesson, Task, 
    StudentProgress, StudentLesson, StudentTask, 
    Achievement, StudentAchievement, CourseInvitation
)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'phone_number', 'last_activity_date')
    list_filter = ('role',)
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'phone_number')
    autocomplete_fields = ('user',)

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('title', 'mentor')
    search_fields = ('title',)
    filter_horizontal = ('students',)
    autocomplete_fields = ('mentor',)

@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ('title', 'course', 'order', 'duration_minutes', 'is_practice')
    list_filter = ('course', 'is_practice')
    search_fields = ('title',)
    ordering = ('course', 'order')

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'course', 'deadline')
    list_filter = ('course',)
    search_fields = ('title',)

@admin.register(StudentProgress)
class StudentProgressAdmin(admin.ModelAdmin):
    list_display = ('student', 'level', 'xp_points')
    list_filter = ('level',)
    search_fields = ('student__username', 'student__first_name', 'student__last_name')
    ordering = ('-xp_points',)

@admin.register(StudentLesson)
class StudentLessonAdmin(admin.ModelAdmin):
    list_display = ('student', 'lesson', 'completed_at')
    list_filter = ('lesson__course', 'completed_at')
    search_fields = ('student__username', 'student__first_name')
    date_hierarchy = 'completed_at'

@admin.register(StudentTask)
class StudentTaskAdmin(admin.ModelAdmin):
    list_display = ('student', 'task', 'status', 'submitted_at')
    list_filter = ('status', 'task__course')
    search_fields = ('student__username', 'task__title')
    list_editable = ('status',)

@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ('title', 'icon', 'required_xp', 'required_level')
    search_fields = ('title',)

@admin.register(StudentAchievement)
class StudentAchievementAdmin(admin.ModelAdmin):
    list_display = ('student', 'achievement', 'unlocked_at')
    list_filter = ('achievement',)
    search_fields = ('student__username',)

@admin.register(CourseInvitation)
class CourseInvitationAdmin(admin.ModelAdmin):
    list_display = ('email', 'course', 'invited_by', 'is_accepted', 'created_at')
    list_filter = ('is_accepted', 'course')
    search_fields = ('email',)
