from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    ROLE_CHOICES = (
        ('CURATOR', 'Куратор'),
        ('MENTOR', 'Ментор'),
        ('STUDENT', 'Студент'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='STUDENT')
    phone_number = models.CharField(max_length=20, blank=True, default='')
    telegram_handle = models.CharField(max_length=64, blank=True, default='')
    last_activity_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Профиль пользователя'
        verbose_name_plural = 'Профили пользователей'

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} ({self.get_role_display()})"

class Course(models.Model):
    title = models.CharField(max_length=128)
    description = models.TextField(blank=True, default='')
    mentor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='mentored_courses', limit_choices_to={'profile__role': 'MENTOR'})
    students = models.ManyToManyField(User, related_name='enrolled_courses', limit_choices_to={'profile__role': 'STUDENT'}, blank=True)

    class Meta:
        verbose_name = 'Курс'
        verbose_name_plural = 'Курсы'

    def __str__(self):
        return self.title

class Lesson(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lessons')
    title = models.CharField(max_length=128)
    description = models.TextField(blank=True, default='')
    video_url = models.URLField(blank=True, default='')
    duration_minutes = models.PositiveIntegerField(default=0)
    order = models.PositiveIntegerField(default=1)
    is_practice = models.BooleanField(default=False)

    class Meta:
        ordering = ['order']
        verbose_name = 'Урок'
        verbose_name_plural = 'Уроки'

    def __str__(self):
        return f"{self.course.title} - {self.title}"

class Task(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='tasks')
    title = models.CharField(max_length=128)
    description = models.TextField(blank=True, default='')
    deadline = models.DateTimeField()

    class Meta:
        verbose_name = 'Задание'
        verbose_name_plural = 'Задания'

    def __str__(self):
        return self.title

class StudentProgress(models.Model):
    student = models.OneToOneField(User, on_delete=models.CASCADE, related_name='progress', limit_choices_to={'profile__role': 'STUDENT'})
    xp_points = models.PositiveIntegerField(default=0)
    level = models.PositiveIntegerField(default=1)

    class Meta:
        verbose_name = 'Прогресс студента'
        verbose_name_plural = 'Прогресс студентов'

    def __str__(self):
        return f"Progress: {self.student.username} (Level {self.level})"

class StudentLesson(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='completed_lessons', limit_choices_to={'profile__role': 'STUDENT'})
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE)
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'lesson')
        verbose_name = 'Пройденный урок'
        verbose_name_plural = 'Пройденные уроки'

class StudentTask(models.Model):
    STATUS_CHOICES = (
        ('NEW', 'Новое'),
        ('PROG', 'В процессе'),
        ('DONE', 'Сдано'),
    )
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tasks', limit_choices_to={'profile__role': 'STUDENT'})
    task = models.ForeignKey(Task, on_delete=models.CASCADE)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='NEW')
    submitted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('student', 'task')
        verbose_name = 'Отправленное задание'
        verbose_name_plural = 'Отправленные задания'

class Achievement(models.Model):
    title = models.CharField(max_length=64)
    description = models.TextField()
    icon = models.CharField(max_length=16, help_text="Emoji or icon class")
    required_xp = models.PositiveIntegerField(default=0)
    required_level = models.PositiveIntegerField(default=1)

    class Meta:
        verbose_name = 'Достижение'
        verbose_name_plural = 'Достижения'

    def __str__(self):
        return self.title

class StudentAchievement(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='achievements', limit_choices_to={'profile__role': 'STUDENT'})
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE)
    unlocked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'achievement')
        verbose_name = 'Достижение студента'
        verbose_name_plural = 'Достижения студентов'

class CourseInvitation(models.Model):
    email = models.EmailField()
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='invitations')
    invited_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='sent_invitations', limit_choices_to={'profile__role__in': ['MENTOR', 'CURATOR']})
    is_accepted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Приглашение на курс'
        verbose_name_plural = 'Приглашения на курс'

    def __str__(self):
        return f"{self.email} -> {self.course.title}"
