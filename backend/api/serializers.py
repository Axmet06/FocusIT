from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, Course, Lesson, Task, StudentProgress, StudentLesson, StudentTask, Achievement, StudentAchievement
from django.utils import timezone
from datetime import timedelta

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['role', 'phone_number', 'telegram_handle', 'last_activity_date']

class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'profile']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username

class CourseSerializer(serializers.ModelSerializer):
    mentor_name = serializers.CharField(source='mentor.get_full_name', read_only=True)

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'mentor_name']

class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = '__all__'

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = '__all__'

class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    full_name = serializers.CharField()
    phone_number = serializers.CharField(required=False, allow_blank=True)

class GrantAccessSerializer(serializers.Serializer):
    email = serializers.EmailField()
    course_id = serializers.IntegerField()

# === СТУДЕНТЫ ===
class StudentProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProgress
        fields = ['xp_points', 'level']

class AchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Achievement
        fields = '__all__'

# === КУРАТОРЫ ===
class CuratorStudentListSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    phone_number = serializers.CharField(source='profile.phone_number', read_only=True)
    telegram_handle = serializers.CharField(source='profile.telegram_handle', read_only=True)
    last_activity_date = serializers.DateTimeField(source='profile.last_activity_date', read_only=True)
    xp_points = serializers.IntegerField(source='progress.xp_points', read_only=True)
    level = serializers.IntegerField(source='progress.level', read_only=True)
    status = serializers.SerializerMethodField()
    completed_lessons_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'full_name', 'phone_number', 'telegram_handle', 'last_activity_date', 'xp_points', 'level', 'status', 'completed_lessons_count']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username

    def get_status(self, obj):
        act = obj.profile.last_activity_date
        if not act: return 'risk'
        return 'risk' if act < timezone.now() - timedelta(days=3) else 'active'

    def get_completed_lessons_count(self, obj):
        return obj.completed_lessons.count()
