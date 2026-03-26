from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from .models import Course, Lesson, Task, StudentProgress, Achievement, StudentTask, StudentAchievement, StudentLesson, CourseInvitation, UserProfile
from .serializers import (
    CourseSerializer, LessonSerializer, TaskSerializer, 
    CuratorStudentListSerializer, StudentProgressSerializer, AchievementSerializer
)
from .serializers_auth import RegisterSerializer, GrantAccessSerializer, CustomTokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class CuratorViewSet(viewsets.ViewSet):
    """ API для Кураторов """
    def list_students(self, request):
        students = User.objects.filter(profile__role='STUDENT').select_related('profile', 'progress')
        serializer = CuratorStudentListSerializer(students, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def reward(self, request, pk=None):
        try:
            student = User.objects.get(pk=pk, profile__role='STUDENT')
            progress = student.progress
            progress.xp_points += 100
            # Упрощенная логика: каждые 200 XP = 1 уровень
            progress.level = (progress.xp_points // 200) + 1
            progress.save()
            return Response({'message': '+100 XP', 'xp_points': progress.xp_points, 'level': progress.level})
        except User.DoesNotExist:
            return Response({'error': 'Student not found'}, status=404)

class MentorCourseViewSet(viewsets.ModelViewSet):
    """ API для Менторов (Курсы, Уроки, Задания) """
    serializer_class = CourseSerializer
    queryset = Course.objects.all()

    # Для демо отдаем все курсы. В реале: = Course.objects.filter(mentor=request.user)

class MentorLessonViewSet(viewsets.ModelViewSet):
    serializer_class = LessonSerializer
    queryset = Lesson.objects.all()

class MentorTaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    queryset = Task.objects.all()

class StudentDashboardViewSet(viewsets.ViewSet):
    """ Расширенное API для Учеников """
    def get_dashboard(self, request, pk=None):
        # Используем текущего авторизованного пользователя
        student = request.user
        if not student.is_authenticated or student.profile.role != 'STUDENT':
            # Если не авторизован как студент, для отладки можем оставить первого, 
            # но лучше возвращать ошибку или 401
            student = User.objects.filter(profile__role='STUDENT').first()
            if not student:
                return Response({'error': 'No students found'}, status=404)

        # 1. Прогресс
        progress = StudentProgressSerializer(student.progress).data

        # 2. Уроки текущего курса студента (допустим первый курс)
        course = student.enrolled_courses.first()
        lessons_data = []
        if course:
            completed_ids = student.completed_lessons.values_list('lesson_id', flat=True)
            for lesson in course.lessons.all().order_by('order'):
                l_status = 'done' if lesson.id in completed_ids else 'locked'
                # Делаем первый невыполненный урок - текущим
                if l_status == 'locked' and not any(l['status'] == 'current' for l in lessons_data):
                    l_status = 'current'
                
                lessons_data.append({
                    'id': lesson.id,
                    'title': lesson.title,
                    'dur': f"{lesson.duration_minutes} мин",
                    'url': lesson.video_url,
                    'status': l_status
                })

        # 3. Задания
        student_tasks = StudentTask.objects.filter(student=student).select_related('task')
        tasks_data = []
        for st in student_tasks:
            tasks_data.append({
                'id': st.id, # id от StudentTask для обновления
                'title': st.task.title,
                'desc': st.task.description,
                'deadline': st.task.deadline.strftime("%d.%m.%Y"),
                'status': st.status.lower()
            })

        # 4. Достижения
        all_achievements = Achievement.objects.all()
        unlocked_ids = student.achievements.values_list('achievement_id', flat=True)
        ach_data = []
        for a in all_achievements:
            ach_data.append({
                'id': a.id,
                'icon': a.icon,
                'name': a.title,
                'desc': a.description,
                'locked': a.id not in unlocked_ids
            })

        return Response({
            'student_name': student.get_full_name() or student.username,
            'progress': progress,
            'lessons': lessons_data,
            'tasks': tasks_data,
            'achievements': ach_data
        })

    @action(detail=True, methods=['post'])
    def submit_task(self, request, pk=None):
        # pk это id из StudentTask
        try:
            st = StudentTask.objects.get(pk=pk)
            st.status = 'DONE'
            st.save()
            
            # Начисляем XP за сдачу
            p = st.student.progress
            p.xp_points += 50
            p.save()
            return Response({'message': 'Задание сдано', 'xp': p.xp_points})
        except StudentTask.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            password = serializer.validated_data['password']
            full_name = serializer.validated_data['full_name']
            phone = serializer.validated_data.get('phone_number', '')

            if User.objects.filter(username=email).exists():
                return Response({'error': 'Пользователь с таким email уже существует'}, status=status.HTTP_400_BAD_REQUEST)

            parts = full_name.split(' ', 1)
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ''

            user = User.objects.create_user(username=email, email=email, password=password, first_name=first_name, last_name=last_name)
            profile = UserProfile.objects.create(user=user, role='STUDENT', phone_number=phone)
            StudentProgress.objects.create(student=user)

            # Check invitations
            invitations = CourseInvitation.objects.filter(email=email, is_accepted=False)
            enrolled_courses = []
            for inv in invitations:
                inv.course.students.add(user)
                inv.is_accepted = True
                inv.save()
                enrolled_courses.append(inv.course.title)

            refresh = RefreshToken.for_user(user)

            return Response({
                'message': 'Регистрация успешна',
                'enrolled_courses': enrolled_courses,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'role': 'STUDENT'
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class GrantAccessView(APIView):
    def post(self, request):
        serializer = GrantAccessSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            course_id = serializer.validated_data['course_id']
            
            try:
                course = Course.objects.get(id=course_id)
            except Course.DoesNotExist:
                return Response({'error': 'Курс не найден'}, status=404)

            user = User.objects.filter(username=email).first()
            if user:
                course.students.add(user)
                return Response({'message': f'Доступ выдан существующему студенту {user.get_full_name() or email}'})
            else:
                # invited_by = request.user if request.user.is_authenticated else None
                CourseInvitation.objects.get_or_create(email=email, course=course)
                return Response({'message': f'Приглашение к курсу "{course.title}" сохранено для {email}. Доступ откроется при регистрации.'})
        return Response(serializer.errors, status=400)
