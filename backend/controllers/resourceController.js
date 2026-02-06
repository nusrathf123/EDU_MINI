import axios from "axios";

// Smart Resource Finder Controller
export const findResources = async (req, res) => {
  try {
    const { query, university, course, semester } = req.body;

    // Validate input
    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least 2 characters for the search query"
      });
    }

    // Check for API key
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Server configuration error: AI service not available"
      });
    }

    console.log(`Finding resources for query: "${query}", university: "${university || 'Not specified'}", course: "${course || 'Not specified'}", semester: "${semester || 'Not specified'}"`);

    // Generate comprehensive resource recommendations
    const resources = await generateResourceRecommendations(query, university, course, semester);

    // Categorize resources
    const categorizedResources = categorizeResources(resources);

    res.json({
      success: true,
      query: {
        subject: query,
        university: university || null,
        course: course || null,
        semester: semester || null
      },
      resources: categorizedResources,
      totalResources: resources.length,
      message: `Found ${resources.length} relevant educational resources for "${query}"`
    });

  } catch (error) {
    console.error("Resource finder error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to find resources. Please try again."
    });
  }
};

// Get VTU-specific resources for Navodaya Institute of Technology Raichur
function getUniversitySpecificResources(query, university, course, semester) {
  const resources = [];
  const lowerQuery = query.toLowerCase();
  const lowerUniversity = university ? university.toLowerCase() : '';

  // VTU (Visvesvaraya Technological University) Resources - Only for Navodaya Institute of Technology Raichur
  if (lowerUniversity.includes('vtu') || lowerUniversity.includes('visvesvaraya') || lowerUniversity.includes('navodaya') || !university) {
    // VTU Computer Science & Engineering Resources
    if (lowerQuery.includes('data structures') || lowerQuery.includes('dsa')) {
      resources.push(
        {
          title: "VTU Data Structures Complete Notes - 18CS32",
          type: "notes",
          url: "#",
          description: `**Module 1: Introduction to Data Structures**
• Abstract Data Types (ADT)
• Data Structures Classification
• Time and Space Complexity Analysis
• Big O Notation: O(1), O(n), O(log n), O(n²)

**Module 2: Arrays and Linked Lists**
• Array Operations: Insert, Delete, Search
• Dynamic Arrays and Memory Management
• Singly Linked List Implementation
• Doubly Linked List with Operations
• Circular Linked List Applications

**Module 3: Stacks and Queues**
• Stack ADT and Applications (Expression Evaluation)
• Queue Implementation using Arrays/Linked Lists
• Circular Queue and Priority Queue
• Stack Applications: Recursion, Function Calls
• Queue Applications: Job Scheduling, Print Queues

**Module 4: Trees**
• Binary Tree Traversals (Inorder, Preorder, Postorder)
• Binary Search Tree (BST) Operations
• AVL Trees and Balancing
• Tree Applications: Expression Trees, File Systems

**Module 5: Graphs and Sorting**
• Graph Representations (Adjacency Matrix/List)
• BFS and DFS Algorithms
• Topological Sorting
• Quick Sort, Merge Sort, Heap Sort Algorithms
• Hashing and Collision Resolution

**Lab Programs:**
1. Array operations and searching algorithms
2. Linked list implementation with all operations
3. Stack and Queue implementation
4. Binary tree traversals and BST operations
5. Graph traversal algorithms (BFS/DFS)`,
          difficulty: "intermediate",
          module: "18CS32 - Complete DSA Syllabus",
          tags: ["VTU", "CSE", "Data Structures", "18CS32", "Complete Notes"]
        },
        {
          title: "VTU DSA Important Questions - VTU Circle",
          type: "question_paper",
          url: "https://vtucircle.com/data-structures-and-applications-bcs304/",
          description: `**Important Questions for 18CS32:**

**Unit 1: Introduction**
1. Explain Abstract Data Types with examples
2. Discuss time complexity analysis with Big O notation
3. Compare arrays vs linked lists with applications

**Unit 2: Linear Data Structures**
4. Implement stack operations using arrays
5. Write algorithm for queue using linked lists
6. Explain circular queue with applications

**Unit 3: Non-Linear Structures**
7. Implement binary tree traversals recursively
8. Discuss AVL tree rotations and balancing
9. Explain graph representations and traversals

**Unit 4: Sorting & Searching**
10. Compare different sorting algorithms with complexities
11. Implement quicksort with partition algorithm
12. Explain hashing techniques and collision handling

**Previous Year Questions:**
• Define ADT and explain with stack example
• Implement BST with insert, delete, search operations
• Explain graph traversal algorithms with examples
• Discuss different sorting techniques and their applications
• Write program for linked list operations in C`,
          difficulty: "advanced",
          module: "18CS32 Important Questions",
          tags: ["VTU", "DSA", "Important Questions", "Exams"]
        },
        {
          title: "VTU DSA Lab Programs - VTU Circle",
          type: "assignment",
          url: "https://vtucircle.com/data-structures-and-applications-bcs304/",
          description: `**VTU 18CS32 Lab Programs:**

**Program 1: Array Operations**
\`\`\`c
#include <stdio.h>
#define MAX 100

void insert(int arr[], int *n, int pos, int val) {
    if (*n >= MAX) {
        printf("Array is full\\n");
        return;
    }
    for(int i=*n; i>pos; i--) {
        arr[i] = arr[i-1];
    }
    arr[pos] = val;
    (*n)++;
}

void delete(int arr[], int *n, int pos) {
    if(pos < 0 || pos >= *n) return;
    for(int i=pos; i<*n-1; i++) {
        arr[i] = arr[i+1];
    }
    (*n)--;
}
// Main function with menu-driven operations
\`\`\`

**Program 2: Linked List Implementation**
\`\`\`c
struct Node {
    int data;
    struct Node* next;
};

struct Node* createNode(int val) {
    struct Node* newNode = (struct Node*)malloc(sizeof(struct Node));
    newNode->data = val;
    newNode->next = NULL;
    return newNode;
}

void insertAtEnd(struct Node** head, int val) {
    struct Node* newNode = createNode(val);
    if(*head == NULL) {
        *head = newNode;
        return;
    }
    struct Node* temp = *head;
    while(temp->next != NULL) {
        temp = temp->next;
    }
    temp->next = newNode;
}
// Complete linked list operations
\`\`\`

**Program 3: Stack using Arrays**
\`\`\`c
#define MAX 100
int stack[MAX];
int top = -1;

void push(int val) {
    if(top >= MAX-1) {
        printf("Stack Overflow\\n");
        return;
    }
    stack[++top] = val;
}

int pop() {
    if(top < 0) {
        printf("Stack Underflow\\n");
        return -1;
    }
    return stack[top--];
}
// Stack applications and conversions
\`\`\``,
          difficulty: "intermediate",
          module: "18CS32 Lab Programs",
          tags: ["VTU", "DSA", "Lab Programs", "C Programming"]
        }
      );
    }

    // VTU Web Technology Resources
    if (lowerQuery.includes('web') || lowerQuery.includes('html') || lowerQuery.includes('javascript') || lowerQuery.includes('php')) {
      resources.push(
        {
          title: "VTU Web Technology Notes - VTU Circle",
          type: "notes",
          url: "https://vtucircle.com/web-technology-bcs603/",
          description: `**Module 1: HTML & CSS Fundamentals**
• HTML5 Structure: Semantic elements, forms, multimedia
• CSS3 Styling: Flexbox, Grid, animations, responsive design
• Bootstrap Framework: Components, utilities, responsive grid
• Web Standards and Accessibility (WCAG guidelines)

**Module 2: Client-Side Programming**
• JavaScript ES6+: Arrow functions, promises, async/await
• DOM Manipulation: Event handling, dynamic content
• AJAX and Fetch API for asynchronous requests
• JSON data handling and API integration
• Local Storage and Session Storage

**Module 3: Server-Side Programming**
• PHP Basics: Variables, arrays, functions, file handling
• Form processing with validation and security
• Session management and cookies
• Database connectivity with MySQL
• CRUD operations using PHP

**Module 4: Database Integration**
• MySQL database design and normalization
• SQL queries: SELECT, INSERT, UPDATE, DELETE
• PHP-MySQL connectivity using mysqli/pdo
• Prepared statements and security
• Database-driven web applications

**Module 5: Advanced Web Technologies**
• XML and JSON data formats
• Web services and API development
• MVC architecture concepts
• Security best practices (XSS, CSRF prevention)
• Deployment and hosting considerations

**Practical Implementation:**
• Dynamic web applications with database
• User authentication and authorization
• E-commerce functionality
• Content management systems`,
          difficulty: "intermediate",
          module: "18CS63 - Complete Web Technology",
          tags: ["VTU", "CSE", "Web Technology", "HTML", "CSS", "JavaScript", "PHP", "MySQL"]
        },
        {
          title: "VTU Web Technology Lab Programs - VTU Circle",
          type: "assignment",
          url: "https://vtucircle.com/web-technology-bcs603/",
          description: `**VTU 18CS63 Lab Programs:**

**Experiment 1: HTML & CSS**
\`\`\`html
<!DOCTYPE html>
<html>
<head>
    <title>VTU Web Tech Lab</title>
    <style>
        .container { max-width: 1200px; margin: 0 auto; }
        .header { background: #667eea; color: white; padding: 20px; }
        .content { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        @media (max-width: 768px) { .content { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>VTU Web Technology Lab</h1>
        </div>
        <div class="content">
            <div>Left Column</div>
            <div>Right Column</div>
        </div>
    </div>
</body>
</html>
\`\`\`

**Experiment 2: JavaScript DOM Manipulation**
\`\`\`javascript
// Dynamic content manipulation
document.addEventListener('DOMContentLoaded', function() {
    const button = document.getElementById('addItem');
    const list = document.getElementById('itemList');

    button.addEventListener('click', function() {
        const newItem = document.createElement('li');
        newItem.textContent = 'New List Item ' + (list.children.length + 1);
        newItem.style.color = '#667eea';
        list.appendChild(newItem);
    });
});

// Form validation
function validateForm() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;

    if (name.length < 2) {
        alert('Name must be at least 2 characters');
        return false;
    }

    const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email');
        return false;
    }

    return true;
}
\`\`\`

**Experiment 3: PHP Database Connectivity**
\`\`\`php
<?php
// Database configuration
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "vtu_webtech";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Insert data
if(isset($_POST['submit'])) {
    $name = $_POST['name'];
    $email = $_POST['email'];

    $sql = "INSERT INTO students (name, email) VALUES ('$name', '$email')";

    if ($conn->query($sql) === TRUE) {
        echo "New record created successfully";
    } else {
        echo "Error: " . $sql . "<br>" . $conn->error;
    }
}

// Display data
$sql = "SELECT id, name, email FROM students";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "ID: " . $row["id"]. " - Name: " . $row["name"]. " - Email: " . $row["email"]. "<br>";
    }
}

$conn->close();
?>
\`\`\``,
          difficulty: "intermediate",
          module: "18CS63 Lab Programs",
          tags: ["VTU", "Web Technology", "Lab Programs", "HTML", "CSS", "JavaScript", "PHP"]
        },
        {
          title: "VTU Web Technology Important Questions - VTU Circle",
          type: "question_paper",
          url: "https://vtucircle.com/web-technology-bcs603/",
          description: `**18CS63 Web Technology Important Questions:**

**Unit 1: HTML & CSS**
1. Explain HTML5 semantic elements with examples
2. Discuss CSS3 flexbox and grid layouts
3. How does Bootstrap framework help in responsive design?

**Unit 2: JavaScript**
4. Explain AJAX and its role in modern web applications
5. Discuss event handling in JavaScript with examples
6. What are promises and async/await in ES6?

**Unit 3: PHP Programming**
7. Explain form handling and validation in PHP
8. Discuss session management and cookies in PHP
9. How to connect PHP with MySQL database?

**Unit 4: Database Integration**
10. Explain SQL CRUD operations with PHP examples
11. Discuss prepared statements and SQL injection prevention
12. How to handle database errors in PHP applications?

**Unit 5: Advanced Topics**
13. Explain XML and JSON data formats in web development
14. Discuss web security best practices (XSS, CSRF)
15. What are web services and REST APIs?

**Previous Year Questions:**
• Design a student registration form using HTML, CSS, JavaScript, and PHP
• Create a database-driven web application for library management
• Implement AJAX functionality for dynamic content loading
• Explain MVC architecture in web application development`,
          difficulty: "advanced",
          module: "18CS63 Important Questions",
          tags: ["VTU", "Web Technology", "Important Questions", "Exams"]
        }
      );
    }

    // VTU Database Management Resources
    if (lowerQuery.includes('database') || lowerQuery.includes('dbms') || lowerQuery.includes('sql')) {
      resources.push(
        {
          title: "VTU DBMS Notes - VTU Circle",
          type: "notes",
          url: "https://vtucircle.com/database-management-system-bcs503/",
          description: `**Module 1: Introduction to DBMS**
• Database System Concepts and Architecture
• Data Models: Hierarchical, Network, Relational, Object-Oriented
• Three-Level Architecture: External, Conceptual, Internal
• Database Administrators (DBA) roles and responsibilities
• Data Independence: Physical and Logical

**Module 2: Relational Model & SQL**
• Relational Algebra Operations: Select, Project, Join, Union
• Entity-Relationship Model (ER Model)
• Normalization: 1NF, 2NF, 3NF, BCNF with examples
• Functional Dependencies and Normalization Theory

**Module 3: SQL & Query Processing**
• DDL, DML, DCL Commands with syntax and examples
• Aggregate functions: COUNT, SUM, AVG, MIN, MAX
• Joins: Inner Join, Left Join, Right Join, Full Join
• Subqueries and Nested Queries
• Views, Indexes, and Constraints

**Module 4: Transaction Management**
• ACID Properties: Atomicity, Consistency, Isolation, Durability
• Transaction States: Active, Partially Committed, Committed, Failed, Aborted
• Concurrency Control: Locks, Timestamp Ordering, Optimistic Methods
• Deadlock Prevention, Detection, and Recovery
• Two-Phase Locking Protocol (2PL)

**Module 5: Database Design & Administration**
• ER Diagram to Relational Schema conversion
• File Organization: Heap, Sorted, Hashed files
• B-Tree and B+ Tree Indexing
• Query Optimization and Execution Plans
• Backup and Recovery: Log-based, Shadow Paging

**SQL Examples:**
\`\`\`sql
-- Create database and tables
CREATE DATABASE university;
USE university;

CREATE TABLE students (
    usn VARCHAR(10) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    semester INT,
    branch VARCHAR(10)
);

-- Insert sample data
INSERT INTO students VALUES
('1VA19CS001', 'John Doe', 5, 'CSE'),
('1VA19CS002', 'Jane Smith', 5, 'CSE');

-- Complex queries
SELECT s.name, s.branch, COUNT(e.course_id) as enrolled_courses
FROM students s
LEFT JOIN enrollments e ON s.usn = e.usn
GROUP BY s.usn, s.name, s.branch
HAVING COUNT(e.course_id) > 2;
\`\`\`

**ER Diagram Example:**
Student (usn, name, semester, branch)
Course (course_id, course_name, credits)
Enrollment (usn, course_id, grade)`,
          difficulty: "intermediate",
          module: "18CS53 - Complete DBMS Syllabus",
          tags: ["VTU", "CSE", "DBMS", "SQL", "Database", "18CS53"]
        },
        {
          title: "VTU DBMS Lab Programs - VTU Circle",
          type: "assignment",
          url: "https://vtucircle.com/database-management-system-bcs503/",
          description: `**VTU 18CS53 DBMS Lab Programs:**

**Experiment 1: SQL DDL Commands**
\`\`\`sql
-- Create database for VTU student management
CREATE DATABASE VTU_Student_DB;
USE VTU_Student_DB;

-- Create tables with constraints
CREATE TABLE Department (
    dept_id INT PRIMARY KEY,
    dept_name VARCHAR(50) NOT NULL,
    hod_name VARCHAR(50)
);

CREATE TABLE Student (
    usn VARCHAR(10) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    dob DATE,
    gender CHAR(1) CHECK (gender IN ('M', 'F')),
    dept_id INT,
    semester INT CHECK (semester BETWEEN 1 AND 8),
    cgpa DECIMAL(3,2) CHECK (cgpa BETWEEN 0 AND 10),
    FOREIGN KEY (dept_id) REFERENCES Department(dept_id)
);

-- Insert sample data
INSERT INTO Department VALUES
(1, 'Computer Science', 'Dr. Smith'),
(2, 'Information Science', 'Dr. Johnson');

INSERT INTO Student VALUES
('1VA19CS001', 'Alice Johnson', '2001-05-15', 'F', 1, 5, 8.5),
('1VA19CS002', 'Bob Wilson', '2001-03-22', 'M', 1, 5, 7.8);
\`\`\`

**Experiment 2: SQL DML Operations**
\`\`\`sql
-- Update student information
UPDATE Student
SET cgpa = 9.0, semester = 6
WHERE usn = '1VA19CS001';

-- Delete students with low CGPA
DELETE FROM Student
WHERE cgpa < 4.0;

-- Complex SELECT queries
SELECT s.name, d.dept_name, s.cgpa
FROM Student s
JOIN Department d ON s.dept_id = d.dept_id
WHERE s.semester = 5 AND s.cgpa > 8.0
ORDER BY s.cgpa DESC;

-- Aggregate functions
SELECT d.dept_name,
       COUNT(*) as total_students,
       AVG(s.cgpa) as avg_cgpa,
       MAX(s.cgpa) as max_cgpa,
       MIN(s.cgpa) as min_cgpa
FROM Student s
JOIN Department d ON s.dept_id = d.dept_id
GROUP BY d.dept_name;
\`\`\`

**Experiment 3: PL/SQL Programming**
\`\`\`sql
-- PL/SQL Block for grade calculation
DECLARE
    student_cgpa Student.cgpa%TYPE;
    grade CHAR(2);
    student_name Student.name%TYPE;
BEGIN
    SELECT name, cgpa INTO student_name, student_cgpa
    FROM Student
    WHERE usn = '&usn_input';

    IF student_cgpa >= 9.0 THEN
        grade := 'O';  -- Outstanding
    ELSIF student_cgpa >= 8.0 THEN
        grade := 'A+';
    ELSIF student_cgpa >= 7.0 THEN
        grade := 'A';
    ELSIF student_cgpa >= 6.0 THEN
        grade := 'B+';
    ELSIF student_cgpa >= 5.0 THEN
        grade := 'B';
    ELSE
        grade := 'F';
    END IF;

    DBMS_OUTPUT.PUT_LINE('Student: ' || student_name);
    DBMS_OUTPUT.PUT_LINE('CGPA: ' || student_cgpa);
    DBMS_OUTPUT.PUT_LINE('Grade: ' || grade);
END;
/
\`\`\`

**Experiment 4: Database Design & ER Diagrams**
\`\`\`sql
-- University Management System Schema
CREATE TABLE College (
    college_id INT PRIMARY KEY,
    college_name VARCHAR(100) NOT NULL,
    location VARCHAR(50),
    established_year INT
);

CREATE TABLE Course (
    course_id VARCHAR(10) PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    duration_years INT,
    credits INT,
    college_id INT,
    FOREIGN KEY (college_id) REFERENCES College(college_id)
);

-- Add VTU-specific constraints
ALTER TABLE Course
ADD CONSTRAINT chk_credits CHECK (credits BETWEEN 120 AND 200);

-- Sample VTU courses
INSERT INTO Course VALUES
('18CS51', 'Management and Entrepreneurship', 4, 150, 1),
('18CS52', 'Computer Networks', 4, 150, 1),
('18CS53', 'Database Management System', 4, 150, 1);
\`\`\``,
          difficulty: "intermediate",
          module: "18CS53 Lab Programs",
          tags: ["VTU", "DBMS", "SQL", "Lab Programs", "PL/SQL"]
        },
        {
          title: "VTU DBMS Important Questions - VTU Circle",
          type: "question_paper",
          url: "https://vtucircle.com/database-management-system-bcs503/",
          description: `**18CS53 DBMS Important Questions:**

**Unit 1: Introduction**
1. **What is DBMS? Explain its advantages over file system.**
   - Database Management System is software that manages databases
   - Advantages: Data independence, integrity, security, concurrent access, backup/recovery

2. **Explain the three-level architecture of DBMS.**
   - External Level: User views
   - Conceptual Level: Logical structure
   - Internal Level: Physical storage

3. **What are the functions of DBA?**
   - Schema definition, storage structure, access authorization
   - Integrity constraint definition, backup/recovery, performance monitoring

**Unit 2: Relational Model**
4. **Explain normalization with examples.**
   - 1NF: Eliminate repeating groups
   - 2NF: Remove partial dependencies
   - 3NF: Remove transitive dependencies
   - BCNF: Every determinant is a candidate key

5. **What is ER model? Explain with university database example.**
   - Entity-Relationship model represents real-world entities
   - Entities: Student, Course, Department
   - Relationships: Enrolls, Teaches, Belongs_to

**Unit 3: SQL**
6. **Write SQL queries for complex operations.**
   \`\`\`sql
   -- Find students with CGPA > 8.5 in CSE
   SELECT name, usn, cgpa
   FROM Student
   WHERE dept_id = (SELECT dept_id FROM Department WHERE dept_name = 'CSE')
   AND cgpa > 8.5;
   \`\`\`

**Unit 4: Transactions**
7. **Explain ACID properties with examples.**
   - Atomicity: All or nothing (bank transfer)
   - Consistency: Valid state transitions
   - Isolation: Concurrent transactions don't interfere
   - Durability: Committed changes persist

8. **What is deadlock? How to prevent it?**
   - Deadlock: Circular waiting for resources
   - Prevention: Hold and wait, no preemption, circular wait prevention
   - Detection: Wait-for graph, rollback victim selection

**Unit 5: Query Processing**
9. **Explain query optimization steps.**
   - Parse query into parse tree
   - Convert to canonical form
   - Choose execution plan with lowest cost
   - Code generation and execution

**Previous Year Questions:**
• Design ER diagram for library management system
• Explain concurrency control techniques in detail
• Write SQL queries for university database
• Discuss database recovery techniques
• Explain distributed database concepts`,
          difficulty: "advanced",
          module: "18CS53 Important Questions",
          tags: ["VTU", "DBMS", "Important Questions", "Exams", "SQL"]
        }
      );
    }

    // VTU Mathematics Resources
    if (lowerQuery.includes('math') || lowerQuery.includes('calculus') || lowerQuery.includes('discrete')) {
      resources.push(
        {
          title: "VTU Engineering Mathematics - VTU Circle",
          type: "notes",
          url: "https://vtucircle.com/engineering-mathematics-bmat301/",
          description: "Complete engineering mathematics notes covering calculus, differential equations, and linear algebra for VTU CSE students.",
          difficulty: "intermediate",
          module: "18MAT31 - Engineering Mathematics",
          tags: ["VTU", "Mathematics", "Engineering", "VTU Circle"]
        },
        {
          title: "VTU Discrete Mathematics - VTU Circle",
          type: "notes",
          url: "https://vtucircle.com/discrete-mathematical-structures-bcs304/",
          description: "Discrete mathematics notes covering logic, sets, graphs, relations, and combinatorics.",
          difficulty: "intermediate",
          module: "18CS34 - Discrete Mathematical Structures",
          tags: ["VTU", "Discrete Math", "Logic", "VTU Circle"]
        },
        {
          title: "Engineering Mathematics - VTU Notes",
          type: "notes",
          url: "https://www.vtunotes.com/engineering-mathematics/",
          description: "Comprehensive engineering mathematics study materials and solved problems.",
          difficulty: "intermediate",
          module: "Mathematics Resources",
          tags: ["VTU Notes", "Engineering Mathematics", "Solved Problems"]
        },
        {
          title: "Discrete Mathematics - Studocu",
          type: "notes",
          url: "https://www.studocu.com/in/search/vtu-discrete-mathematics",
          description: "Discrete mathematics assignments, notes, and practice problems from Studocu.",
          difficulty: "intermediate",
          module: "Discrete Math Resources",
          tags: ["Studocu", "Discrete Mathematics", "Practice Problems"]
        }
      );
    }

    // VTU Computer Networks
    if (lowerQuery.includes('network') || lowerQuery.includes('tcp') || lowerQuery.includes('ip')) {
      resources.push(
        {
          title: "VTU Computer Networks Notes - VTU Circle",
          type: "notes",
          url: "https://vtucircle.com/computer-networks-bcs502/",
          description: "Detailed notes on computer networks covering OSI model, TCP/IP, routing, and network security for VTU CSE.",
          difficulty: "intermediate",
          module: "18CS52 - Computer Networks",
          tags: ["VTU", "Networks", "TCP/IP", "OSI", "VTU Circle"]
        },
        {
          title: "Computer Networks - VTU Notes",
          type: "notes",
          url: "https://www.vtunotes.com/computer-networks/",
          description: "Comprehensive computer networks study materials and notes from VTU Notes platform.",
          difficulty: "intermediate",
          module: "Networking Fundamentals",
          tags: ["VTU Notes", "Computer Networks", "Study Materials"]
        },
        {
          title: "VTU CN Lab Programs - VTU Circle",
          type: "assignment",
          url: "https://vtucircle.com/computer-networks-bcs502/",
          description: "Computer Networks laboratory programs and assignments for VTU practical sessions.",
          difficulty: "intermediate",
          module: "CN Lab Programs",
          tags: ["VTU", "Lab Programs", "Networking", "VTU Circle"]
        },
        {
          title: "Computer Networks - Scribd Resources",
          type: "notes",
          url: "https://www.scribd.com/search?query=vtu%20computer%20networks",
          description: "Computer Networks study materials, notes, and tutorials available on Scribd.",
          difficulty: "intermediate",
          module: "Networking Resources",
          tags: ["Scribd", "Computer Networks", "Tutorials"]
        }
      );
    }

    // VTU Operating Systems
    if (lowerQuery.includes('operating system') || lowerQuery.includes('os ') || lowerQuery.includes('linux')) {
      resources.push(
        {
          title: "VTU Operating Systems Notes - VTU Circle",
          type: "notes",
          url: "https://vtucircle.com/operating-systems-bcs303/",
          description: "Complete OS notes covering process management, memory management, file systems, and scheduling algorithms.",
          difficulty: "intermediate",
          module: "18CS43 - Operating Systems",
          tags: ["VTU", "OS", "Processes", "Memory", "VTU Circle"]
        },
        {
          title: "Operating Systems - VTU Notes",
          type: "notes",
          url: "https://www.vtunotes.com/operating-systems/",
          description: "Comprehensive operating systems study materials and notes from VTU Notes platform.",
          difficulty: "intermediate",
          module: "OS Fundamentals",
          tags: ["VTU Notes", "Operating Systems", "Study Materials"]
        },
        {
          title: "VTU OS Important Questions - VTU Circle",
          type: "question_paper",
          url: "https://vtucircle.com/operating-systems-bcs303/",
          description: "Important questions and question bank for Operating Systems examination.",
          difficulty: "advanced",
          module: "OS Important Questions",
          tags: ["VTU", "Important Questions", "OS", "VTU Circle"]
        },
        {
          title: "Operating Systems - Studocu Materials",
          type: "notes",
          url: "https://www.studocu.com/in/search/vtu-operating-systems",
          description: "Operating Systems notes, assignments, and study guides from Studocu platform.",
          difficulty: "intermediate",
          module: "OS Study Resources",
          tags: ["Studocu", "Operating Systems", "Assignments"]
        }
      );
    }

    // VTU General Resources
    if (resources.length === 0) {
      resources.push(
        {
          title: "VTU Circle - Complete Study Materials",
          type: "interactive",
          url: "https://vtucircle.com/",
          description: "VTU Circle - Complete study materials, notes, question papers, and resources for all VTU subjects and branches.",
          difficulty: "intermediate",
          module: "All Subjects",
          tags: ["VTU", "Study Materials", "Complete Resources"]
        },
        {
          title: "VTU Official Website",
          type: "interactive",
          url: "https://vtu.ac.in/",
          description: "Official VTU website with syllabus, notifications, and academic resources.",
          difficulty: "beginner",
          module: "Official Resources",
          tags: ["VTU", "Official", "Syllabus"]
        },
        {
          title: "VTU Results Portal",
          type: "interactive",
          url: "https://results.vtu.ac.in/",
          description: "VTU examination results and academic performance portal.",
          difficulty: "beginner",
          module: "Results & Grades",
          tags: ["VTU", "Results", "Examination"]
        }
      );
    }
  }


  // Add comprehensive VTU resources from various educational platforms
  if (resources.length === 0) {
    resources.push(
      {
        title: "VTU Circle - Complete Study Materials",
        type: "interactive",
        url: "https://vtucircle.com/",
        description: "VTU Circle - Complete study materials, notes, question papers, and resources for all VTU subjects and branches. Best resource for Navodaya Institute students.",
        difficulty: "intermediate",
        module: "All VTU Subjects",
        tags: ["VTU Circle", "Complete Resources", "Navodaya Institute"]
      },
      {
        title: "VTU Notes - All Subject Materials",
        type: "notes",
        url: "https://www.vtunotes.com/",
        description: "VTU Notes platform with comprehensive study materials for all engineering branches and semesters at Navodaya Institute.",
        difficulty: "intermediate",
        module: "Study Materials",
        tags: ["VTU Notes", "Study Materials", "All Subjects"]
      },
      {
        title: "VTU Code - Programming Resources",
        type: "interactive",
        url: "https://www.vtucode.com/",
        description: "VTU Code platform with programming resources, lab programs, and coding solutions for Navodaya Institute CSE students.",
        difficulty: "intermediate",
        module: "Programming Resources",
        tags: ["VTU Code", "Programming", "CSE", "Lab Programs"]
      },
      {
        title: "VTU Question Papers - Scribd Collection",
        type: "question_paper",
        url: "https://www.scribd.com/search?query=vtu%20question%20papers",
        description: "Scribd collection of VTU question papers for all branches and semesters. Perfect for Navodaya Institute exam preparation.",
        difficulty: "intermediate",
        module: "Question Papers",
        tags: ["Scribd", "Question Papers", "All Branches"]
      },
      {
        title: "VTU Study Materials - Studocu",
        type: "notes",
        url: "https://www.studocu.com/in/search/vtu",
        description: "Studocu platform with VTU study materials, notes, assignments, and practice questions for Navodaya Institute students.",
        difficulty: "intermediate",
        module: "Study Resources",
        tags: ["Studocu", "Study Materials", "Assignments"]
      },
      {
        title: "VTU Engineering Notes - CourseHero",
        type: "notes",
        url: "https://www.coursehero.com/search/results/?q=vtu",
        description: "CourseHero VTU resources including lecture notes, study guides, and practice materials for Navodaya Institute engineering students.",
        difficulty: "intermediate",
        module: "Engineering Notes",
        tags: ["CourseHero", "Lecture Notes", "Engineering"]
      },
      {
        title: "VTU Previous Year Papers - ExamTime",
        type: "question_paper",
        url: "https://www.examtimequiz.com/search?q=vtu",
        description: "ExamTime platform with VTU previous year question papers and mock tests for Navodaya Institute exam preparation.",
        difficulty: "advanced",
        module: "Mock Tests",
        tags: ["ExamTime", "Mock Tests", "Previous Papers"]
      },
      {
        title: "VTU Lab Manuals - PDF Drive",
        type: "assignment",
        url: "https://www.pdfdrive.com/search?q=vtu+lab+manual",
        description: "PDF Drive collection of VTU lab manuals and practical guides for all engineering branches at Navodaya Institute.",
        difficulty: "intermediate",
        module: "Lab Manuals",
        tags: ["PDF Drive", "Lab Manuals", "Practical Guides"]
      },
      {
        title: "VTU Official Website",
        type: "interactive",
        url: "https://vtu.ac.in/",
        description: "Official VTU website with syllabus, notifications, results, and academic resources for Navodaya Institute of Technology Raichur students.",
        difficulty: "beginner",
        module: "Official Resources",
        tags: ["VTU Official", "Syllabus", "Results"]
      },
      {
        title: "VTU Results Portal",
        type: "interactive",
        url: "https://results.vtu.ac.in/",
        description: "VTU examination results portal for Navodaya Institute of Technology Raichur students across all semesters and branches.",
        difficulty: "beginner",
        module: "Results & Grades",
        tags: ["VTU Results", "Examination", "Grades"]
      }
    );
  }

  return resources;
}

// Generate real resource recommendations with university-specific links
async function generateResourceRecommendations(query, university, course, semester) {
  // First, try to get university-specific resources
  const universityResources = getUniversitySpecificResources(query, university, course, semester);

  if (universityResources.length > 0) {
    // Return university-specific resources
    return universityResources;
  }

  // Fallback to AI-generated resources for general cases
  const prompt = `You are an expert educational resource finder. Based on the following student query, generate a comprehensive list of relevant educational resources.

STUDENT QUERY:
- Subject/Topic: ${query}
- University/Institution: ${university || 'General/Not specified'}
- Course/Program: ${course || 'General/Not specified'}
- Semester/Year: ${semester || 'Not specified'}

REQUIREMENTS:
1. Generate 15-25 realistic educational resources that a student would actually find useful
2. Include direct links to real educational websites (use actual domains like khanacademy.org, coursera.org, nptel.ac.in, etc.)
3. Cover different types of resources: video lectures, notes, question papers, assignments, reference materials
4. Include module/chapter-wise breakdown where relevant
5. Consider the university/course context for more specific resources
6. Include both free and premium resources
7. Provide clear, descriptive titles for each resource

RESOURCE TYPES TO INCLUDE:
- Video Lectures & Tutorials
- Lecture Notes & Study Materials
- Question Papers & Solutions
- Assignment & Project Resources
- Reference Books & Articles
- Practice Tests & Quizzes
- Interactive Learning Platforms
- Research Papers & Case Studies

FORMAT: Return a JSON array of resource objects with these exact properties:
- title: Clear, descriptive title
- type: One of ["video", "notes", "question_paper", "assignment", "book", "article", "practice_test", "interactive", "research"]
- url: Realistic direct link (use real domains)
- description: Brief description (50-100 words)
- difficulty: One of ["beginner", "intermediate", "advanced"]
- module: Module/chapter name if applicable
- tags: Array of relevant tags

Make sure all links are to real, accessible educational websites.`;

  try {
    const aiResponse = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an expert educational resource curator. Generate realistic, accessible educational resources with real website links."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 3000,
        temperature: 0.7
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.APP_URL || "http://localhost:5000",
          "X-Title": "EduMini Resource Finder"
        },
        timeout: 25000
      }
    );

    const content = aiResponse.data.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error("No content received from AI");
    }

    // Extract JSON from response
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("No JSON array found in AI response");
    }

    const resources = JSON.parse(jsonMatch[0]);

    // Validate and clean the resources
    return resources.map(resource => ({
      title: resource.title || "Untitled Resource",
      type: resource.type || "notes",
      url: resource.url || "#",
      description: resource.description || "Educational resource",
      difficulty: resource.difficulty || "intermediate",
      module: resource.module || null,
      tags: Array.isArray(resource.tags) ? resource.tags : []
    }));

  } catch (error) {
    console.error("AI resource generation error:", error);

    // Fallback: Generate basic resources based on query
    return generateFallbackResources(query, university, course, semester);
  }
}

// Fallback resource generation
function generateFallbackResources(query, university, course, semester) {
  const baseResources = [
    {
      title: `${query} - Introduction Lecture`,
      type: "video",
      url: "https://www.youtube.com/results?search_query=" + encodeURIComponent(query + " introduction lecture"),
      description: `Introduction to ${query} covering basic concepts and fundamental principles.`,
      difficulty: "beginner",
      module: "Module 1: Introduction",
      tags: ["introduction", "basics", "lecture"]
    },
    {
      title: `${query} Study Notes & Materials`,
      type: "notes",
      url: "https://www.khanacademy.org/search?page_search_query=" + encodeURIComponent(query),
      description: `Comprehensive study notes and learning materials for ${query}.`,
      difficulty: "intermediate",
      module: "Study Materials",
      tags: ["notes", "study", "materials"]
    },
    {
      title: `${query} Previous Year Question Papers`,
      type: "question_paper",
      url: "https://www.questionpapers.com/search/" + encodeURIComponent(query),
      description: `Collection of previous year question papers for ${query} examinations.`,
      difficulty: "intermediate",
      module: "Question Papers",
      tags: ["question", "papers", "exam", "practice"]
    },
    {
      title: `${query} Reference Book Recommendations`,
      type: "book",
      url: "https://www.amazon.com/s?k=" + encodeURIComponent(query + " textbook"),
      description: `Recommended textbooks and reference books for ${query} studies.`,
      difficulty: "intermediate",
      module: "Reference Materials",
      tags: ["books", "textbook", "reference"]
    },
    {
      title: `${query} Online Course on Coursera`,
      type: "interactive",
      url: "https://www.coursera.org/courses?query=" + encodeURIComponent(query),
      description: `Interactive online courses and specializations for ${query} on Coursera.`,
      difficulty: "intermediate",
      module: "Online Learning",
      tags: ["course", "online", "interactive"]
    }
  ];

  // Add university-specific resources if university is provided
  if (university) {
    baseResources.unshift({
      title: `${university} ${query} Syllabus & Curriculum`,
      type: "notes",
      url: `https://www.google.com/search?q=${encodeURIComponent(university + " " + query + " syllabus")}`,
      description: `${university} specific syllabus and curriculum for ${query}.`,
      difficulty: "beginner",
      module: "Curriculum",
      tags: ["syllabus", "curriculum", university.toLowerCase()]
    });
  }

  return baseResources;
}

// Categorize resources by type
function categorizeResources(resources) {
  const categories = {
    videos: [],
    notes: [],
    questionPapers: [],
    assignments: [],
    books: [],
    articles: [],
    practiceTests: [],
    interactive: [],
    research: []
  };

  resources.forEach(resource => {
    switch (resource.type) {
      case 'video':
        categories.videos.push(resource);
        break;
      case 'notes':
        categories.notes.push(resource);
        break;
      case 'question_paper':
        categories.questionPapers.push(resource);
        break;
      case 'assignment':
        categories.assignments.push(resource);
        break;
      case 'book':
        categories.books.push(resource);
        break;
      case 'article':
        categories.articles.push(resource);
        break;
      case 'practice_test':
        categories.practiceTests.push(resource);
        break;
      case 'interactive':
        categories.interactive.push(resource);
        break;
      case 'research':
        categories.research.push(resource);
        break;
      default:
        categories.notes.push(resource);
    }
  });

  return categories;
}

// Get popular subjects and universities (for suggestions)
export const getResourceSuggestions = async (req, res) => {
  try {
    const suggestions = {
      subjects: [
        "Data Structures & Algorithms",
        "Database Management Systems",
        "Operating Systems",
        "Computer Networks",
        "Web Development",
        "Machine Learning",
        "Physics",
        "Chemistry",
        "Mathematics",
        "Biology",
        "English Literature",
        "Business Management",
        "Economics",
        "Psychology",
        "History"
      ],
      universities: [
        "Visvesvaraya Technological University (VTU) - Navodaya Institute of Technology Raichur"
      ],
      resourceTypes: [
        "Lecture Notes",
        "Question Papers",
        "Video Lectures",
        "Assignments",
        "Reference Books",
        "Practice Tests",
        "Research Papers",
        "Interactive Tutorials"
      ]
    };

    res.json({
      success: true,
      suggestions: suggestions
    });

  } catch (error) {
    console.error("Resource suggestions error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load suggestions"
    });
  }
};
