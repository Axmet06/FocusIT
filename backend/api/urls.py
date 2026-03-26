from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CuratorViewSet, MentorCourseViewSet, MentorLessonViewSet, MentorTaskViewSet,
    StudentDashboardViewSet, RegisterView, GrantAccessView, CustomTokenObtainPairView
)

router = DefaultRouter()
router.register(r'mentor/courses', MentorCourseViewSet, basename='mentor-courses')
router.register(r'mentor/lessons', MentorLessonViewSet, basename='mentor-lessons')
router.register(r'mentor/tasks', MentorTaskViewSet, basename='mentor-tasks')

urlpatterns = [
    # Curator
    path('curator/students/', CuratorViewSet.as_view({'get': 'list_students'}), name='curator-students'),
    path('curator/reward/<int:pk>/', CuratorViewSet.as_view({'post': 'reward'}), name='curator-reward'),
    path('curator/grant-access/', GrantAccessView.as_view(), name='grant-access'),

    # Student
    path('student/dashboard/', StudentDashboardViewSet.as_view({'get': 'get_dashboard'}), name='student-dashboard'),
    path('student/task/<int:pk>/submit/', StudentDashboardViewSet.as_view({'post': 'submit_task'}), name='student-submit-task'),

    # Auth
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/register/', RegisterView.as_view(), name='auth-register'),

    # Mentor (Router)
    path('', include(router.urls)),
]
