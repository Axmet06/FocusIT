import os
import django
from django.utils import timezone
from datetime import timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'focusit.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import (
    UserProfile, Course, Lesson, Task, 
    StudentProgress, StudentLesson, StudentTask,
    Achievement, StudentAchievement
)

def run():
    print("Clearing old data...")
    User.objects.all().delete()
    Course.objects.all().delete()
    Achievement.objects.all().delete()

    print("Creating Achievements...")
    achs = [
        Achievement.objects.create(title="Первый старт", description="Завершил первый урок", icon="🚀", required_xp=0, required_level=1),
        Achievement.objects.create(title="На огне", description="3 дня подряд занятий", icon="🔥", required_xp=100, required_level=1),
        Achievement.objects.create(title="Отличник", description="Сдал задание без ошибок", icon="💯", required_xp=200, required_level=2),
        Achievement.objects.create(title="Читатель", description="Прошёл 5 уроков", icon="📚", required_xp=300, required_level=3),
        Achievement.objects.create(title="XP-коллектор", description="Набрал 500 XP", icon="⚡", required_xp=500, required_level=4),
        Achievement.objects.create(title="Серебряный", description="Достиг 5-го уровня", icon="🏅", required_xp=700, required_level=5),
        Achievement.objects.create(title="Звезда", description="Сдал все задания вовремя", icon="🌟", required_xp=1000, required_level=8),
        Achievement.objects.create(title="Выпускник", description="Завершил весь курс", icon="🎓", required_xp=1500, required_level=10),
    ]

    print("Creating users (Curator, Mentors, Students)...")
    curator = User.objects.create_user(username='curator', password='password', first_name='Главный', last_name='Куратор')
    UserProfile.objects.create(user=curator, role='CURATOR')

    mentor1 = User.objects.create_user(username='mentor_asel', password='password', first_name='Асель', last_name='Бекова')
    UserProfile.objects.create(user=mentor1, role='MENTOR', telegram_handle='@asel_b')

    mentor2 = User.objects.create_user(username='mentor_ivan', password='password', first_name='Иван', last_name='Иванов')
    UserProfile.objects.create(user=mentor2, role='MENTOR', telegram_handle='@ivan_i')

    students_data = [
        ('daniyar_s', 'Данияр', 'Сейткали', '+77079876543', '@daniyar_s', 740, 5, 2),
        ('aigerim_n', 'Айгерим', 'Нурланова', '+77001234567', '@aigerim_nur', 1250, 7, 1),
        ('madina_t', 'Мадина', 'Токтарова', '+77012345678', '@madina_t', 2100, 11, 0),
        ('bekzod_r', 'Бекзод', 'Расулов', '+998901234567', '', 90, 1, 10),
        ('jansaya_a', 'Жансая', 'Ахметова', '', '@jansaya_a', 870, 5, 3),
    ]

    students = []
    for uname, fname, lname, phone, tg, xp, lvl, days_ago in students_data:
        u = User.objects.create_user(username=uname, password='password', first_name=fname, last_name=lname)
        UserProfile.objects.create(
            user=u, role='STUDENT', phone_number=phone, telegram_handle=tg,
            last_activity_date=timezone.now() - timedelta(days=days_ago)
        )
        StudentProgress.objects.create(student=u, xp_points=xp, level=lvl)
        students.append(u)

        # Unlock some achievements
        for a in achs:
            if xp >= a.required_xp:
                StudentAchievement.objects.create(student=u, achievement=a)

    print("Creating Courses, Lessons and Tasks...")
    course_python = Course.objects.create(title='Python Начинающие', description='Основы программирования на Python', mentor=mentor1)
    for s in students: course_python.students.add(s)

    course_web = Course.objects.create(title='Web Development', description='Основы HTML, CSS и JS', mentor=mentor1)

    lessons_data = [
        ("Введение в Python", "28", True),
        ("Переменные и типы данных", "35", True),
        ("Условия (if/elif/else)", "30", True),
        ("Циклы (for, while)", "38", True),
        ("Функции и область видимости", "42", True),
        ("Списки и словари", "45", True),
        ("Работа с файлами", "33", False),
        ("ООП", "60", False),
        ("Исключения", "28", False),
        ("Финальный проект", "90", False),
    ]

    for i, (title, dur, is_done) in enumerate(lessons_data):
        l = Lesson.objects.create(course=course_python, title=title, duration_minutes=int(dur), order=i+1, video_url="https://youtube.com/watch?v=dQw4w9WgXcQ")
        if is_done:
            for s in students:
                StudentLesson.objects.create(student=s, lesson=l)

    tasks_data = [
        ("Калькулятор", "Консольный калькулятор на Python", 5, 'PROG'),
        ("Список покупок", "Приложение: add/remove/show", 2, 'DONE'),
        ("Угадай число", "Игра: компьютер загадывает число", 10, 'NEW'),
        ("Функции: 10 задач", "Написать 10 функций с параметрами", -1, 'DONE'),
        ("Словарный справочник", "Программа для хранения слов", 15, 'NEW'),
    ]

    for title, desc, dl_days, status in tasks_data:
        t = Task.objects.create(course=course_python, title=title, description=desc, deadline=timezone.now() + timedelta(days=dl_days))
        for s in students:
            StudentTask.objects.create(student=s, task=t, status=status)

    print("Done! Users credentials: password=password")
    print("Example: curator / password")
    print("Example: mentor_asel / password")
    print("Example: daniyar_s / password")

if __name__ == '__main__':
    run()
