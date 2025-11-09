# Learning Management System

A full-stack Learning Management System (LMS) built with a Spring Boot backend and a React frontend. The application provides a comprehensive platform for managing educational activities, including user administration, course and subject management, student enrollment, session scheduling, attendance tracking, and payment processing.

## Key Features

- **Role-Based Access Control**: Differentiated experiences and permissions for **Admin**, **Teacher**, and **Student** roles.
- **User Management**: Admins can create, view, update, and delete user accounts.
- **Course & Subject Management**: Admins can define subjects (e.g., ICT, Maths) and create courses, assigning them to specific subjects, grades, and teachers.
- **Student Enrollment**: Admins and teachers can manage student enrollments in various courses. Students can view their own enrollments.
- **Session Scheduling**: Teachers and admins can schedule individual class sessions for courses, specifying times and locations or online meeting links.
- **Attendance Tracking**: Teachers can mark student attendance (Present, Late, Absent) for each session.
- **Payment Processing**: Students can upload payment proofs (e.g., bank slips) for their enrollments. Admins and teachers can then approve or reject these proofs.
- **Reporting**: Generate month-wise payment reports, filterable by course, year, and payment status. Includes a CSV export feature.
- **Secure Authentication**: Implements JWT-based authentication with access and refresh tokens. Refresh tokens are securely handled via HttpOnly cookies.

## Technology Stack

- **Backend**:
    - Java 17
    - Spring Boot 3
    - Spring Security (with JWT)
    - Spring Data JPA / Hibernate
    - MySQL
    - Maven
- **Frontend**:
    - React 19
    - Vite
    - React Router
    - Tailwind CSS
    - Axios

## Architecture Overview

The project is structured as a modern monolithic application with a clear separation between the backend and frontend.

- **Backend (`src/main/java/com/example/learning`)**:
  - A RESTful API built with Spring Boot. It handles all business logic, data persistence, and security.
  - Exposes endpoints under `/api`.
  - Uses JWT for stateless authentication and manages user sessions.

- **Frontend (`/frontend`)**:
  - A responsive Single Page Application (SPA) built with React and Vite.
  - It communicates with the backend API to fetch and display data.
  - Implements role-based UI rendering, ensuring users only see the components and navigation links relevant to their permissions.

## Setup and Installation

### Prerequisites

- JDK 17 or newer
- Maven
- Node.js and npm
- A running MySQL instance

### Backend Setup

1.  **Configure Database**:
    Open `src/main/resources/application.properties` and update the `spring.datasource` properties to match your MySQL setup.

    ```properties
    spring.datasource.url=jdbc:mysql://localhost:3306/lms?useSSL=false
    spring.datasource.username=your_mysql_username
    spring.datasource.password=your_mysql_password
    ```

2.  **Configure JWT Secret**:
    The JWT secret key is also located in `application.properties`. You can keep the default or generate a new one.

    ```properties
    app.jwt.secret=0ATm+OKSu7eHgrYOWkua+OObTQJqTJsEVr57c2RrBgs=
    ```

3.  **Run the Backend**:
    Navigate to the root directory of the project and run the application using the Maven wrapper.

    ```bash
    # On Linux/macOS
    ./mvnw spring-boot:run

    # On Windows
    mvnw.cmd spring-boot:run
    ```

    The backend server will start on `http://localhost:8080`.

### Frontend Setup

1.  **Navigate to the Frontend Directory**:
    ```bash
    cd frontend
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Run the Frontend**:
    ```bash
    npm run dev
    ```

    The frontend development server will start, typically on `http://localhost:5173`. Open this URL in your browser to use the application.

## Core Functionality

The application is organized into several modules, each corresponding to a key feature of the LMS.

| Module               | Description                                                                                                     | Roles with Access                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| **Dashboard**        | Provides a summary of key statistics and quick actions tailored to the user's role.                             | Admin, Teacher, Student                |
| **Users**            | CRUD operations for all user accounts.                                                                          | Admin                                  |
| **Subjects**         | CRUD operations for academic subjects.                                                                          | Admin                                  |
| **Courses**          | CRUD operations for courses, linking subjects and teachers.                                                     | Admin                                  |
| **Enrollments**      | Manages student course enrollments and their status (Pending, Active, Suspended).                               | Admin, Teacher (view), Student (own)   |
| **Sessions**         | CRUD for class sessions (e.g., date, time, location).                                                           | Admin, Teacher                         |
| **Attendance**       | Allows teachers to mark and update attendance for students in a session.                                        | Admin, Teacher                         |
_**Payments**          | Allows students to upload payment proofs for their enrollments.                                                 | Admin, Student                         |
| **Verify Payments**  | Interface for admins and teachers to review, approve, or reject pending payment proofs.                           | Admin, Teacher                         |
| **Payments Report**  | Generates a filterable, month-wise report of student payments and their status. Supports exporting data to CSV. | Admin, Teacher                         |

### File Uploads

Payment proofs and other files are uploaded to a local directory. The location is configured in `application.properties` via the `lms.upload-dir` property, which defaults to `./uploads`. Ensure this directory exists and the application has write permissions.
