const { Assessment } = require('../models/Assessment');
const { Content } = require('../models/Content');

// Sample assessment questions for engineering domain
const engineeringAssessment = {
  domain: 'engineering',
  subDomain: 'computer-science',
  title: 'Computer Science Fundamentals Assessment',
  description: 'Evaluate your knowledge in programming, data structures, and computer science concepts',
  timeLimit: 30,
  passingScore: 60,
  questions: [
    {
      question: 'What is the time complexity of binary search?',
      options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
      correctAnswer: 'O(log n)',
      difficulty: 'medium',
      topic: 'Data Structures',
      explanation: 'Binary search divides the search space in half with each comparison, resulting in O(log n) time complexity.'
    },
    {
      question: 'Which of the following is NOT a programming paradigm?',
      options: ['Object-Oriented', 'Functional', 'Procedural', 'Algorithmic'],
      correctAnswer: 'Algorithmic',
      difficulty: 'easy',
      topic: 'Programming Concepts',
      explanation: 'Algorithmic is not a programming paradigm. The main paradigms are Object-Oriented, Functional, and Procedural.'
    },
    {
      question: 'What does SQL stand for?',
      options: ['Structured Query Language', 'Simple Query Language', 'Standard Query Language', 'System Query Language'],
      correctAnswer: 'Structured Query Language',
      difficulty: 'easy',
      topic: 'Database',
      explanation: 'SQL stands for Structured Query Language, used for managing relational databases.'
    },
    {
      question: 'Which data structure uses LIFO (Last In, First Out) principle?',
      options: ['Queue', 'Stack', 'Array', 'Linked List'],
      correctAnswer: 'Stack',
      difficulty: 'easy',
      topic: 'Data Structures',
      explanation: 'Stack follows LIFO principle where the last element added is the first one to be removed.'
    },
    {
      question: 'What is the purpose of version control systems like Git?',
      options: ['Code compilation', 'Track changes in code', 'Debug programs', 'Optimize performance'],
      correctAnswer: 'Track changes in code',
      difficulty: 'medium',
      topic: 'Software Development',
      explanation: 'Version control systems track changes in code over time and enable collaboration among developers.'
    },
    {
      question: 'Which of the following is a NoSQL database?',
      options: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite'],
      correctAnswer: 'MongoDB',
      difficulty: 'medium',
      topic: 'Database',
      explanation: 'MongoDB is a NoSQL document database, while the others are relational (SQL) databases.'
    },
    {
      question: 'What does API stand for?',
      options: ['Application Programming Interface', 'Advanced Programming Interface', 'Automated Programming Interface', 'Application Process Interface'],
      correctAnswer: 'Application Programming Interface',
      difficulty: 'easy',
      topic: 'Software Development',
      explanation: 'API stands for Application Programming Interface, which allows different software applications to communicate.'
    },
    {
      question: 'Which sorting algorithm has the best average-case time complexity?',
      options: ['Bubble Sort', 'Selection Sort', 'Merge Sort', 'Insertion Sort'],
      correctAnswer: 'Merge Sort',
      difficulty: 'hard',
      topic: 'Algorithms',
      explanation: 'Merge Sort has O(n log n) average-case time complexity, which is optimal for comparison-based sorting.'
    },
    {
      question: 'What is the main advantage of cloud computing?',
      options: ['Faster processing', 'Scalability and flexibility', 'Better security', 'Lower cost always'],
      correctAnswer: 'Scalability and flexibility',
      difficulty: 'medium',
      topic: 'Cloud Computing',
      explanation: 'Cloud computing provides scalability and flexibility to scale resources up or down based on demand.'
    },
    {
      question: 'Which protocol is used for secure web communication?',
      options: ['HTTP', 'HTTPS', 'FTP', 'SMTP'],
      correctAnswer: 'HTTPS',
      difficulty: 'easy',
      topic: 'Web Development',
      explanation: 'HTTPS (HTTP Secure) uses SSL/TLS encryption for secure web communication.'
    }
  ]
};

// Sample content for engineering domain
const sampleContent = [
  {
    title: 'Introduction to Programming',
    description: 'Learn the basics of programming concepts and logic',
    type: 'video',
    domain: 'engineering',
    subDomain: 'computer-science',
    topic: 'Programming Concepts',
    difficulty: 'beginner',
    duration: 45,
    url: 'https://www.youtube.com/watch?v=zOjov-2OZ0E',
    metadata: {
      author: 'Tech Academy',
      source: 'YouTube',
      tags: ['programming', 'basics', 'logic'],
      language: 'english'
    },
    learningOutcomes: [
      'Understand basic programming concepts',
      'Learn about variables and data types',
      'Understand control structures'
    ],
    ratings: { average: 4.5, count: 120 }
  },
  {
    title: 'Data Structures Fundamentals',
    description: 'Complete guide to arrays, linked lists, stacks, and queues',
    type: 'pdf',
    domain: 'engineering',
    subDomain: 'computer-science',
    topic: 'Data Structures',
    difficulty: 'intermediate',
    duration: 60,
    url: 'https://opendsa-server.cs.vt.edu/ODSA/Books/Everything/html/index.html',
    content: 'Structured reference for arrays, linked lists, stacks, queues, trees, and complexity analysis with examples and practice.',
    metadata: {
      author: 'CS Department',
      source: 'University Materials',
      tags: ['data-structures', 'algorithms', 'computer-science'],
      language: 'english'
    },
    learningOutcomes: [
      'Master basic data structures',
      'Understand time and space complexity',
      'Implement data structures in code'
    ],
    ratings: { average: 4.7, count: 89 }
  },
  {
    title: 'Database Design Principles',
    description: 'Learn how to design efficient and normalized databases',
    type: 'article',
    domain: 'engineering',
    subDomain: 'computer-science',
    topic: 'Database',
    difficulty: 'intermediate',
    duration: 30,
    content: 'Covers normalization, ER modeling, keys, constraints, indexing basics, and practical SQL schema design patterns.',
    metadata: {
      author: 'Database Expert',
      source: 'Tech Blog',
      tags: ['database', 'design', 'normalization'],
      language: 'english'
    },
    learningOutcomes: [
      'Understand database normalization',
      'Learn ER diagram creation',
      'Master SQL query optimization'
    ],
    ratings: { average: 4.3, count: 67 }
  },
  {
    title: 'Web Development Basics Quiz',
    description: 'Test your knowledge of HTML, CSS, and JavaScript',
    type: 'quiz',
    domain: 'engineering',
    subDomain: 'computer-science',
    topic: 'Web Development',
    difficulty: 'beginner',
    duration: 20,
    metadata: {
      author: 'Web Academy',
      source: 'Interactive Platform',
      tags: ['web-development', 'html', 'css', 'javascript'],
      language: 'english'
    },
    learningOutcomes: [
      'Test HTML knowledge',
      'Evaluate CSS skills',
      'Check JavaScript understanding'
    ],
    ratings: { average: 4.1, count: 156 }
  },
  {
    title: 'Software Engineering Project',
    description: 'Build a complete web application using modern technologies',
    type: 'project',
    domain: 'engineering',
    subDomain: 'computer-science',
    topic: 'Software Development',
    difficulty: 'advanced',
    duration: 180,
    content: 'Project requirements and guidelines...',
    prerequisites: ['Web Development', 'Database'],
    metadata: {
      author: 'Industry Expert',
      source: 'Project Hub',
      tags: ['project', 'web-app', 'full-stack'],
      language: 'english'
    },
    learningOutcomes: [
      'Build a complete application',
      'Integrate frontend and backend',
      'Deploy to production'
    ],
    ratings: { average: 4.8, count: 45 }
  },
  {
    title: 'Cloud Computing Fundamentals',
    description: 'Introduction to cloud services and deployment models',
    type: 'video',
    domain: 'engineering',
    subDomain: 'computer-science',
    topic: 'Cloud Computing',
    difficulty: 'intermediate',
    duration: 75,
    url: 'https://www.youtube.com/watch?v=2LaAJq1lB1Q',
    metadata: {
      author: 'Cloud Expert',
      source: 'Tech Platform',
      tags: ['cloud', 'aws', 'deployment'],
      language: 'english'
    },
    learningOutcomes: [
      'Understand cloud service models',
      'Learn about major cloud providers',
      'Deploy applications to cloud'
    ],
    ratings: { average: 4.6, count: 78 }
  }
];

// Function to seed sample data
const seedSampleData = async () => {
  try {
    // Check if assessment already exists
    const existingAssessment = await Assessment.findOne({ 
      domain: 'engineering', 
      subDomain: 'computer-science' 
    });
    
    if (!existingAssessment) {
      await Assessment.create(engineeringAssessment);
      console.log('Sample assessment created');
    }

    // Check if content already exists
    const existingContent = await Content.countDocuments({ domain: 'engineering' });
    
    if (existingContent === 0) {
      await Content.insertMany(sampleContent);
      console.log('Sample content created');
    }

    console.log('Sample data seeding completed');
  } catch (error) {
    console.error('Error seeding sample data:', error);
  }
};

module.exports = { seedSampleData };
