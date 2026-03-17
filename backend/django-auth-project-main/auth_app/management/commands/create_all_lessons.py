from django.core.management.base import BaseCommand
from auth_app.models import Course, CourseEnrollment, Lesson, LessonResource, CourseVideo, TheoryConcept


class Command(BaseCommand):
    help = 'Create detailed lessons for all courses with content, examples, and practice tasks'

    def handle(self, *args, **options):
        self.stdout.write("Creating detailed lessons for all courses...")
        
        # Get all courses
        courses = Course.objects.all()
        self.stdout.write(f"Found {courses.count()} courses")
        
        for course in courses:
            self.create_lessons_for_course(course)
        
        self.stdout.write(self.style.SUCCESS("✓ All lessons created successfully!"))

    def create_lessons_for_course(self, course):
        """Create detailed lessons for a specific course based on topic"""
        
        # Define lesson templates based on topic
        lesson_templates = self.get_lesson_templates(course.topic)
        
        for i, template in enumerate(lesson_templates, 1):
            # Check if lesson already exists
            lesson, created = Lesson.objects.get_or_create(
                course=course,
                order_index=i,
                defaults={
                    'title': template['title'],
                    'content': template['content'],
                    'examples': template['examples'],
                    'code_snippet': template['code_snippet'],
                    'practice_task': template['practice_task'],
                    'duration_minutes': 5,
                    'is_locked': i > 1  # First lesson is unlocked
                }
            )
            
            if created:
                self.stdout.write(f"  ✓ Created: {lesson.title}")
                
                # Create resources for this lesson
                self.create_resources_for_lesson(lesson, template.get('resources', []))

    def get_lesson_templates(self, topic):
        """Return lesson templates based on topic"""
        
        templates = {
            'Data Structures': [
                {
                    'title': 'Introduction to Arrays',
                    'content': '''
                        <h2>What are Arrays?</h2>
                        <p>Arrays are fundamental data structures that store elements in contiguous memory locations. They provide O(1) random access to elements using indices.</p>
                        <h3>Key Characteristics:</h3>
                        <ul>
                            <li><strong>Fixed Size:</strong> Once created, the size cannot change</li>
                            <li><strong>Zero-indexed:</strong> First element is at index 0</li>
                            <li><strong>Contiguous Memory:</strong> Elements are stored next to each other</li>
                            <li><strong>Homogeneous:</strong> All elements must be of the same type</li>
                        </ul>
                        <h3>Time Complexity:</h3>
                        <ul>
                            <li>Access: O(1)</li>
                            <li>Search: O(n)</li>
                            <li>Insertion: O(n)</li>
                            <li>Deletion: O(n)</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Real-World Examples:</h3>
                        <ol>
                            <li><strong>Student Grade List:</strong> Storing test scores for a class</li>
                            <li><strong>Playlist:</strong> Managing songs in a music playlist</li>
                            <li><strong>Inventory:</strong> Tracking products in a warehouse</li>
                            <li><strong>Temperature Readings:</strong> Storing daily temperatures for a month</li>
                        </ol>
                        <h3>Example Scenario:</h3>
                        <p>Imagine you're building a attendance system. You need to store attendance (Present/Absent) for 30 students in a class. An array of 30 boolean values would be perfect!</p>
                    ''',
                    'code_snippet': '''# Array Operations in Python

# Creating an array
numbers = [1, 2, 3, 4, 5]
print("Array:", numbers)

# Accessing elements (O(1))
print("First element:", numbers[0])
print("Last element:", numbers[-1])

# Modifying elements
numbers[0] = 10
print("After modification:", numbers)

# Array methods
numbers.append(6)        # Add to end
numbers.insert(0, 0)    # Insert at index
numbers.remove(5)        # Remove first occurrence
popped = numbers.pop()   # Remove and return last

print("Final array:", numbers)''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Create an array of your favorite 5 fruits and print each one</li>
                            <li>Write a function to find the sum of all elements in an array</li>
                            <li>Find the maximum and minimum element in an array</li>
                            <li>Reverse an array without using built-in functions</li>
                            <li>Find the second largest element in an array</li>
                        </ol>
                        <h3>Advanced Challenge:</h3>
                        <p>Write a program to find the pair of elements that sum to a given target value.</p>
                    ''',
                    'resources': [
                        {'title': 'GeeksforGeeks - Arrays', 'url': 'https://www.geeksforgeeks.org/array-data-structure/', 'type': 'documentation'},
                        {'title': 'LeetCode - Array Problems', 'url': 'https://leetcode.com/tag/array/', 'type': 'practice'},
                    ]
                },
                {
                    'title': 'Two Pointers Technique',
                    'content': '''
                        <h2>Two Pointers Technique</h2>
                        <p>Two pointers is an optimization technique that uses two pointers to solve problems efficiently in O(1) or O(n) space.</p>
                        <h3>When to Use:</h3>
                        <ul>
                            <li>Sorted arrays</li>
                            <li>Finding pairs with certain sum</li>
                            <li>Removing duplicates in-place</li>
                            <li>Partitioning arrays</li>
                        </ul>
                        <h3>Types of Two Pointers:</h3>
                        <ol>
                            <li><strong>Opposite Direction:</strong> One at start, one at end (move towards each other)</li>
                            <li><strong>Same Direction:</strong> Both start at beginning (sliding window)</li>
                        </ol>
                    ''',
                    'examples': '''
                        <h3>Example 1: Pair Sum in Sorted Array</h3>
                        <p>Given sorted array [1, 2, 3, 4, 6], find if two numbers sum to target 8.</p>
                        <ul>
                            <li>Start: left=0 (1), right=4 (6) → sum=7 < 8</li>
                            <li>Move left: left=1 (2), right=4 (6) → sum=8 ✓ Found!</li>
                        </ul>
                        <h3>Example 2: Remove Duplicates</h3>
                        <p>Given [1,1,2,2,3], modify in-place to [1,2,3]</p>
                    ''',
                    'code_snippet': '''# Two Pointers - Pair Sum
def two_sum(arr, target):
    left, right = 0, len(arr) - 1
    
    while left < right:
        current_sum = arr[left] + arr[right]
        
        if current_sum == target:
            return [left, right]
        elif current_sum < target:
            left += 1
        else:
            right -= 1
    
    return [-1, -1]  # No solution

# Test
arr = [1, 2, 3, 4, 6]
print(two_sum(arr, 8))  # Output: [1, 4]''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Find the container that holds the most water</li>
                            <li>Remove duplicates from sorted array</li>
                            <li>Find the triplet that sums to zero</li>
                            <li>Squares of a sorted array</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'LeetCode Two Pointers', 'url': 'https://leetcode.com/tag/two-pointers/', 'type': 'practice'},
                        {'title': 'Two Pointers Pattern', 'url': 'https://www.geeksforgeeks.org/two-pointer-technique/', 'type': 'tutorial'},
                    ]
                },
                {
                    'title': 'Sliding Window Technique',
                    'content': '''
                        <h2>Sliding Window Pattern</h2>
                        <p>The sliding window technique is used to perform operations on a specific window size of an array or string.</p>
                        <h3>Types:</h3>
                        <ul>
                            <li><strong>Fixed Size:</strong> Window size is fixed</li>
                            <li><strong>Dynamic Size:</strong> Window size varies based on conditions</li>
                        </ul>
                        <h3>When to Use:</h3>
                        <ul>
                            <li>Maximum/Minimum sum of k consecutive elements</li>
                            <li>Longest substring with k distinct characters</li>
                            <li>String anagrams</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Example: Maximum Sum Subarray</h3>
                        <p>Find maximum sum of 3 consecutive elements in [2, 1, 5, 1, 3, 2]</p>
                        <ul>
                            <li>Window 1: [2,1,5] = 8</li>
                            <li>Window 2: [1,5,1] = 7</li>
                            <li>Window 3: [5,1,3] = 9 ✓ Max</li>
                        </ul>
                    ''',
                    'code_snippet': '''# Sliding Window - Maximum Sum
def max_sum_subarray(arr, k):
    # Handle edge cases
    if not arr or k <= 0 or k > len(arr):
        return 0
    
    # Calculate sum of first window
    window_sum = sum(arr[:k])
    max_sum = window_sum
    
    # Slide the window
    for i in range(k, len(arr)):
        window_sum = window_sum - arr[i-k] + arr[i]
        max_sum = max(max_sum, window_sum)
    
    return max_sum

# Test
arr = [2, 1, 5, 1, 3, 2]
k = 3
print(f"Max sum: {max_sum_subarray(arr, k)}")  # 9''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Maximum sum subarray of size k</li>
                            <li>Count anagrams of a pattern in text</li>
                            <li>Longest substring with k distinct characters</li>
                            <li>Maximum fruit in baskets</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Sliding Window LeetCode', 'url': 'https://leetcode.com/tag/sliding-window/', 'type': 'practice'},
                    ]
                },
                {
                    'title': 'Introduction to Linked Lists',
                    'content': '''
                        <h2>Linked Lists</h2>
                        <p>A linked list is a linear data structure where elements are stored in nodes, and each node points to the next node.</p>
                        <h3>Types of Linked Lists:</h3>
                        <ol>
                            <li><strong>Singly Linked List:</strong> Each node points to next</li>
                            <li><strong>Doubly Linked List:</strong> Each node points to next and previous</li>
                            <li><strong>Circular Linked List:</strong> Last node points to first</li>
                        </ol>
                        <h3>Advantages over Arrays:</h3>
                        <ul>
                            <li>Dynamic size</li>
                            <li>Efficient insertions/deletions</li>
                            <li>No memory wastage</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Real-World Examples:</h3>
                        <ol>
                            <li><strong>Music Playlist:</strong> Songs linked to next/previous</li>
                            <li><strong>Browser History:</strong> Back/Forward navigation</li>
                            <li><strong>Image Viewer:</strong> Next/Previous image</li>
                        </ol>
                    ''',
                    'code_snippet': '''# Linked List Implementation
class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class LinkedList:
    def __init__(self):
        self.head = None
    
    def append(self, data):
        new_node = Node(data)
        if not self.head:
            self.head = new_node
            return
        current = self.head
        while current.next:
            current = current.next
        current.next = new_node
    
    def display(self):
        current = self.head
        while current:
            print(current.data, end=" -> ")
            current = current.next
        print("None")

# Usage
ll = LinkedList()
ll.append(1)
ll.append(2)
ll.append(3)
ll.display()  # 1 -> 2 -> 3 -> None''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Reverse a linked list</li>
                            <li>Detect if a linked list has a cycle</li>
                            <li>Find the middle of a linked list</li>
                            <li>Merge two sorted linked lists</li>
                            <li>Delete a node in a linked list</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Linked List LeetCode', 'url': 'https://leetcode.com/tag/linked-list/', 'type': 'practice'},
                    ]
                },
                {
                    'title': 'Stacks and Queues',
                    'content': '''
                        <h2>Stacks and Queues</h2>
                        <h3>Stack - LIFO (Last In First Out)</h3>
                        <p>Think of a stack of plates - you can only add or remove from the top.</p>
                        <h4>Operations:</h4>
                        <ul>
                            <li>push() - Add element to top</li>
                            <li>pop() - Remove element from top</li>
                            <li>peek() - View top element</li>
                            <li>isEmpty() - Check if empty</li>
                        </ul>
                        <h3>Queue - FIFO (First In First Out)</h3>
                        <p>Think of a ticket line - first person in line gets served first.</p>
                        <h4>Operations:</h4>
                        <ul>
                            <li>enqueue() - Add to rear</li>
                            <li>dequeue() - Remove from front</li>
                            <li>front() - View front element</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Stack Use Cases:</h3>
                        <ol>
                            <li>Function call stack in programming</li>
                            <li>Undo/Redo functionality</li>
                            <li>Expression evaluation</li>
                            <li>Browser back button</li>
                        </ol>
                        <h3>Queue Use Cases:</h3>
                        <ol>
                            <li>Print queue</li>
                            <li>Breadth-First Search (BFS)</li>
                            <li>Task scheduling</li>
                            <li>Customer service calls</li>
                        </ol>
                    ''',
                    'code_snippet': '''# Stack Implementation
class Stack:
    def __init__(self):
        self.items = []
    
    def push(self, item):
        self.items.append(item)
    
    def pop(self):
        return self.items.pop() if self.items else None
    
    def peek(self):
        return self.items[-1] if self.items else None

# Queue Implementation using collections
from collections import deque

class Queue:
    def __init__(self):
        self.items = deque()
    
    def enqueue(self, item):
        self.items.append(item)
    
    def dequeue(self):
        return self.items.popleft() if self.items else None
    
    def front(self):
        return self.items[0] if self.items else None

# Usage
stack = Stack()
stack.push(1)
stack.push(2)
print(stack.pop())  # 2

queue = Queue()
queue.enqueue(1)
queue.enqueue(2)
print(queue.dequeue())  # 1''',
                    'practice_task': '''
                        <h3>Stack Problems:</h3>
                        <ol>
                            <li>Valid Parentheses</li>
                            <li>Reverse a string using stack</li>
                            <li>Next Greater Element</li>
                        </ol>
                        <h3>Queue Problems:</h3>
                        <ol>
                            <li>Implement BFS for a binary tree</li>
                            <li>Generate binary numbers from 1 to n</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Stack Problems', 'url': 'https://leetcode.com/tag/stack/', 'type': 'practice'},
                        {'title': 'Queue Problems', 'url': 'https://leetcode.com/tag/queue/', 'type': 'practice'},
                    ]
                }
            ],
            
            'Algorithms': [
                {
                    'title': 'Binary Search Fundamentals',
                    'content': '''
                        <h2>Binary Search</h2>
                        <p>Binary search is a divide-and-conquer algorithm that finds the position of a target value within a sorted array.</p>
                        <h3>Key Requirements:</h3>
                        <ul>
                            <li><strong>Sorted Array:</strong> The array must be sorted</li>
                            <li><strong>O(log n):</strong> Time complexity - halves search space each step</li>
                        </ul>
                        <h3>How It Works:</h3>
                        <ol>
                            <li>Find middle element</li>
                            <li>If target equals middle, found!</li>
                            <li>If target < middle, search left half</li>
                            <li>If target > middle, search right half</li>
                            <li>Repeat until found or search space exhausted</li>
                        </ol>
                    ''',
                    'examples': '''
                        <h3>Example:</h3>
                        <p>Search for 7 in [1, 3, 5, 7, 9, 11, 13, 15]</p>
                        <ul>
                            <li>Step 1: mid = 9 (index 3), 7 < 9 → search left</li>
                            <li>Step 2: mid = 3 (index 1), 7 > 3 → search right</li>
                            <li>Step 3: mid = 7 (index 3), 7 = 7 → Found!</li>
                        </ul>
                        <p>Time: O(log n) = O(3) for this example</p>
                    ''',
                    'code_snippet': '''# Binary Search - Iterative
def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    
    while left <= right:
        mid = (left + right) // 2
        
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    
    return -1  # Not found

# Binary Search - Recursive
def binary_search_recursive(arr, target, left, right):
    if left > right:
        return -1
    
    mid = (left + right) // 2
    
    if arr[mid] == target:
        return mid
    elif arr[mid] < target:
        return binary_search_recursive(arr, target, mid + 1, right)
    else:
        return binary_search_recursive(arr, target, left, mid - 1)

# Test
arr = [1, 3, 5, 7, 9, 11, 13, 15]
print(binary_search(arr, 7))  # Output: 3''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Search in rotated sorted array</li>
                            <li>Find first and last position of element</li>
                            <li>Find square root of a number</li>
                            <li>Search insert position</li>
                            <li>Find minimum in rotated sorted array</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Binary Search LeetCode', 'url': 'https://leetcode.com/tag/binary-search/', 'type': 'practice'},
                    ]
                },
                {
                    'title': 'Sorting Algorithms Overview',
                    'content': '''
                        <h2>Sorting Algorithms</h2>
                        <p>Sorting is the process of arranging elements in a specific order (ascending or descending).</p>
                        <h3>Common Sorting Algorithms:</h3>
                        <table border="1">
                            <tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th></tr>
                            <tr><td>Bubble Sort</td><td>O(n)</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td></tr>
                            <tr><td>Selection Sort</td><td>O(n²)</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td></tr>
                            <tr><td>Insertion Sort</td><td>O(n)</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td></tr>
                            <tr><td>Merge Sort</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n)</td></tr>
                            <tr><td>Quick Sort</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n²)</td><td>O(log n)</td></tr>
                        </table>
                    ''',
                    'examples': '''
                        <h3>When to Use Which:</h3>
                        <ul>
                            <li><strong>Quick Sort:</strong> General purpose, in-place</li>
                            <li><strong>Merge Sort:</strong> Stable, linked lists</li>
                            <li><strong>Insertion Sort:</strong> Nearly sorted data</li>
                            <li><strong>Heap Sort:</strong> In-place, O(n log n)</li>
                        </ul>
                    ''',
                    'code_snippet': '''# Bubble Sort
def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        swapped = False
        for j in range(0, n-i-1):
            if arr[j] > arr[j+1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr

# Quick Sort
def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    
    pivot = arr[0]
    left = [x for x in arr[1:] if x <= pivot]
    right = [x for x in arr[1:] if x > pivot]
    
    return quick_sort(left) + [pivot] + quick_sort(right)

# Test
arr = [64, 34, 25, 12, 22, 11, 90]
print("Bubble Sort:", bubble_sort(arr.copy()))
print("Quick Sort:", quick_sort(arr))''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Sort colors (Dutch National Flag)</li>
                            <li>Sort an array of 0s, 1s, and 2s</li>
                            <li>Find the kth largest element</li>
                            <li>Merge sorted arrays</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Sorting LeetCode', 'url': 'https://leetcode.com/tag/sorting/', 'type': 'practice'},
                    ]
                },
                {
                    'title': 'Dynamic Programming Basics',
                    'content': '''
                        <h2>Dynamic Programming</h2>
                        <p>Dynamic Programming (DP) is an optimization technique that solves complex problems by breaking them into simpler subproblems.</p>
                        <h3>Key Concepts:</h3>
                        <ol>
                            <li><strong>Optimal Substructure:</strong> Solution can be built from optimal solutions of subproblems</li>
                            <li><strong>Overlapping Subproblems:</strong> Same subproblems solved multiple times</li>
                        </ol>
                        <h3>DP Approaches:</h3>
                        <ul>
                            <li><strong>Top-Down (Memoization):</strong> Recursive with caching</li>
                            <li><strong>Bottom-Up (Tabulation):</strong> Iterative, build from base case</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Classic DP Problems:</h3>
                        <ol>
                            <li><strong>Fibonacci:</strong> 1, 1, 2, 3, 5, 8, 13...</li>
                            <li><strong>Climbing Stairs:</strong> Ways to reach nth stair</li>
                            <li><strong>Coin Change:</strong> Minimum coins for amount</li>
                            <li><strong>Longest Common Subsequence</strong></li>
                        </ol>
                    ''',
                    'code_snippet': '''# Fibonacci - Top-Down (Memoization)
def fib_memo(n, memo={}):
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    
    memo[n] = fib_memo(n-1, memo) + fib_memo(n-2, memo)
    return memo[n]

# Fibonacci - Bottom-Up (Tabulation)
def fib_tab(n):
    if n <= 1:
        return n
    
    dp = [0] * (n + 1)
    dp[1] = 1
    
    for i in range(2, n + 1):
        dp[i] = dp[i-1] + dp[i-2]
    
    return dp[n]

# Space Optimized
def fib_optimized(n):
    if n <= 1:
        return n
    
    prev2, prev1 = 0, 1
    
    for _ in range(2, n + 1):
        curr = prev1 + prev2
        prev2 = prev1
        prev1 = curr
    
    return prev1

# Test
print(fib_memo(10))   # 55
print(fib_tab(10))    # 55
print(fib_optimized(10))  # 55''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Climbing stairs (Easy)</li>
                            <li>House robber (Easy)</li>
                            <li>Coin change (Medium)</li>
                            <li>Longest increasing subsequence (Medium)</li>
                            <li>0/1 Knapsack (Hard)</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'DP LeetCode', 'url': 'https://leetcode.com/tag/dynamic-programming/', 'type': 'practice'},
                    ]
                },
                {
                    'title': 'Graph Traversals: BFS & DFS',
                    'content': '''
                        <h2>Graph Traversals</h2>
                        <h3>BFS - Breadth First Search</h3>
                        <p>Explores level by level using a queue.</p>
                        <ul>
                            <li>Time: O(V + E)</li>
                            <li>Space: O(V)</li>
                            <li>Shortest path in unweighted graph</li>
                        </ul>
                        <h3>DFS - Depth First Search</h3>
                        <p>Explores as deep as possible using recursion/stack.</p>
                        <ul>
                            <li>Time: O(V + E)</li>
                            <li>Space: O(V)</li>
                            <li>Detecting cycles, topological sort</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>When to Use BFS:</h3>
                        <ol>
                            <li>Shortest path in unweighted graph</li>
                            <li>Level order traversal</li>
                            <li>Finding connected components</li>
                        </ol>
                        <h3>When to Use DFS:</h3>
                        <ol>
                            <li>Path finding</li>
                            <li>Cycle detection</li>
                            <li>Topological sorting</li>
                        </ol>
                    ''',
                    'code_snippet': '''from collections import deque

# BFS Implementation
def bfs(graph, start):
    visited = set([start])
    queue = deque([start])
    result = []
    
    while queue:
        vertex = queue.popleft()
        result.append(vertex)
        
        for neighbor in graph[vertex]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    
    return result

# DFS Implementation
def dfs(graph, start, visited=None, result=None):
    if visited is None:
        visited = set()
        result = []
    
    visited.add(start)
    result.append(start)
    
    for neighbor in graph[start]:
        if neighbor not in visited:
            dfs(graph, neighbor, visited, result)
    
    return result

# Graph as Adjacency List
graph = {
    'A': ['B', 'C'],
    'B': ['D', 'E'],
    'C': ['F'],
    'D': [],
    'E': ['F'],
    'F': []
}

print("BFS:", bfs(graph, 'A'))  # ['A', 'B', 'C', 'D', 'E', 'F']
print("DFS:", dfs(graph, 'A'))  # ['A', 'B', 'D', 'E', 'F', 'C']''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Number of islands</li>
                            <li>Clone graph</li>
                            <li>Course schedule ( topological sort)</li>
                            <li>Word ladder</li>
                            <li>Pacific Atlantic water flow</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Graph LeetCode', 'url': 'https://leetcode.com/tag/graph/', 'type': 'practice'},
                    ]
                }
            ],
            
            'System Design': [
                {
                    'title': 'Scalability Fundamentals',
                    'content': '''
                        <h2>System Design - Scalability</h2>
                        <p>Scalability is the ability of a system to handle growth.</p>
                        <h3>Types of Scaling:</h3>
                        <h4>Vertical Scaling (Scale Up)</h4>
                        <ul>
                            <li>Add more power to existing machine</li>
                            <li>More CPU, RAM, storage</li>
                            <li>Simpler but has limits</li>
                        </ul>
                        <h4>Horizontal Scaling (Scale Out)</h4>
                        <ul>
                            <li>Add more machines</li>
                            <li>Load balancer distributes traffic</li>
                            <li>More complex but unlimited</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Real-World Examples:</h3>
                        <ol>
                            <li><strong>Netflix:</strong> Millions of users streaming simultaneously</li>
                            <li><strong>Amazon:</strong> Black Friday traffic</li>
                            <li><strong>Twitter:</strong> Millions of tweets per day</li>
                        </ol>
                        <h3>Challenges at Scale:</h3>
                        <ul>
                            <li>Data consistency</li>
                            <li>Network latency</li>
                            <li>Load balancing</li>
                            <li>Database bottlenecks</li>
                        </ul>
                    ''',
                    'code_snippet': '''# Load Balancer Example (Simple Round Robin)
class LoadBalancer:
    def __init__(self, servers):
        self.servers = servers
        self.current = 0
    
    def get_server(self):
        server = self.servers[self.current]
        self.current = (self.current + 1) % len(self.servers)
        return server
    
    def add_server(self, server):
        self.servers.append(server)
    
    def remove_server(self, server):
        if server in self.servers:
            self.servers.remove(server)

# Simple consistent hashing example
def consistent_hash(key, num_servers):
    return hash(key) % num_servers

# Usage
lb = LoadBalancer(['server1', 'server2', 'server3'])
for i in range(10):
    print(f"Request {i+1} -> {lb.get_server()}")''',
                    'practice_task': '''
                        <h3>Practice System Design:</h3>
                        <ol>
                            <li>Design Twitter timeline</li>
                            <li>Design a URL shortener</li>
                            <li>Design a chat system</li>
                            <li>Design a ride-sharing app</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'System Design Primer', 'url': 'https://github.com/donnemartin/system-design-primer', 'type': 'docs'},
                        {'title': 'High Scalability', 'url': 'http://highscalability.com/', 'type': 'docs'},
                    ]
                },
                {
                    'title': 'Caching Strategies',
                    'content': '''
                        <h2>Caching</h2>
                        <p>Caching stores frequently accessed data in fast storage to reduce latency and database load.</p>
                        <h3>Cache Strategies:</h3>
                        <h4>Cache-Aside:</h4>
                        <p>App checks cache first, then database</p>
                        <h4>Write-Through:</h4>
                        <p>Write to cache and database simultaneously</p>
                        <h4>Write-Behind:</h4>
                        <p>Write to cache, async write to database</p>
                        <h4>Refresh-Ahead:</h4>
                        <p>Proactively refresh expiring cache entries</p>
                    ''',
                    'examples': '''
                        <h3>Popular Cache Systems:</h3>
                        <ol>
                            <li><strong>Redis:</strong> In-memory data store</li>
                            <li><strong>Memcached:</strong> Distributed memory caching</li>
                            <li><strong>CDN:</strong> Content Delivery Network</li>
                        </ol>
                        <h3>Cache Invalidation:</h3>
                        <ul>
                            <li>TTL (Time To Live)</li>
                            <li>LRU (Least Recently Used)</li>
                            <li>LFU (Least Frequently Used)</li>
                        </ul>
                    ''',
                    'code_snippet': '''# Simple LRU Cache Implementation
class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.cache = {}
        self.order = []
    
    def get(self, key):
        if key not in self.cache:
            return -1
        
        # Move to end (most recently used)
        self.order.remove(key)
        self.order.append(key)
        return self.cache[key]
    
    def put(self, key, value):
        if key in self.cache:
            self.order.remove(key)
        elif len(self.cache) >= self.capacity:
            # Remove least recently used
            lru = self.order.pop(0)
            del self.cache[lru]
        
        self.cache[key] = value
        self.order.append(key)

# Usage
cache = LRUCache(3)
cache.put('a', 1)
cache.put('b', 2)
cache.put('c', 3)
print(cache.get('a'))  # 1
cache.put('d', 4)      # Evicts 'b'
print(cache.get('b'))  # -1''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Design and implement LRU cache</li>
                            <li>Design Redis-like distributed cache</li>
                            <li>Implement cache with TTL</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Redis Documentation', 'url': 'https://redis.io/documentation', 'type': 'docs'},
                    ]
                }
            ],
            
            'Web Development': [
                {
                    'title': 'React Fundamentals',
                    'content': '''
                        <h2>React - Component-Based UI</h2>
                        <p>React is a JavaScript library for building user interfaces using components.</p>
                        <h3>Core Concepts:</h3>
                        <ol>
                            <li><strong>Components:</strong> Reusable UI pieces</li>
                            <li><strong>JSX:</strong> JavaScript + HTML syntax</li>
                            <li><strong>Props:</strong> Data passed to components</li>
                            <li><strong>State:</strong> Component's internal data</li>
                            <li><strong>Hooks:</strong> Functions for state/lifecycle</li>
                        </ol>
                        <h3>Key Hooks:</h3>
                        <ul>
                            <li>useState - Manage state</li>
                            <li>useEffect - Side effects</li>
                            <li>useContext - Global state</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Component Examples:</h3>
                        <ol>
                            <li><strong>Button:</strong> Reusable clickable element</li>
                            <li><strong>Card:</strong> Content container</li>
                            <li><strong>Navbar:</strong> Navigation header</li>
                            <li><strong>Form:</strong> User input handler</li>
                        </ol>
                    ''',
                    'code_snippet': '''import React, { useState, useEffect } from 'react';

function Counter() {
    const [count, setCount] = useState(0);
    
    useEffect(() => {
        // Runs after every render
        console.log(\`Count: \${count}\`);
        
        // Cleanup function
        return () => console.log('Cleanup');
    }, [count]);  // Only re-run when count changes
    
    return (
        <div>
            <p>Count: {count}</p>
            <button onClick={() => setCount(count + 1)}>
                Increment
            </button>
        </div>
    );
}

// Component with props
function Greeting({ name }) {
    return <h1>Hello, {name}!</h1>;
}

// Usage
function App() {
    return (
        <div>
            <Counter />
            <Greeting name="World" />
        </div>
    );
}

export default App;''',
                    'practice_task': '''
                        <h3>Practice Projects:</h3>
                        <ol>
                            <li>Build a todo list app</li>
                            <li>Create a weather dashboard</li>
                            <li>Build a movie search app</li>
                            <li>Create a quiz application</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'React Documentation', 'url': 'https://react.dev/', 'type': 'docs'},
                        {'title': 'freeCodeCamp React', 'url': 'https://www.freecodecamp.org/learn/front-end-development-libraries/', 'type': 'tutorial'},
                    ]
                },
                {
                    'title': 'REST API Design',
                    'content': '''
                        <h2>REST API Design</h2>
                        <p>REST (Representational State Transfer) is an architectural style for designing networked applications.</p>
                        <h3>HTTP Methods:</h3>
                        <ul>
                            <li><strong>GET:</strong> Retrieve resources</li>
                            <li><strong>POST:</strong> Create new resources</li>
                            <li><strong>PUT:</strong> Update entire resource</li>
                            <li><strong>PATCH:</strong> Partial update</li>
                            <li><strong>DELETE:</strong> Remove resource</li>
                        </ul>
                        <h3>Status Codes:</h3>
                        <ul>
                            <li>200 - OK</li>
                            <li>201 - Created</li>
                            <li>400 - Bad Request</li>
                            <li>404 - Not Found</li>
                            <li>500 - Server Error</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>API Endpoints Example - Users</h3>
                        <ul>
                            <li>GET /api/users - List users</li>
                            <li>GET /api/users/123 - Get user</li>
                            <li>POST /api/users - Create user</li>
                            <li>PUT /api/users/123 - Update user</li>
                            <li>DELETE /api/users/123 - Delete user</li>
                        </ul>
                    ''',
                    'code_snippet': '''# Express.js REST API Example
const express = require('express');
const app = express();
app.use(express.json());

// In-memory database
let users = [
    { id: 1, name: 'John', email: 'john@example.com' }
];

// GET all users
app.get('/api/users', (req, res) => {
    res.json({ success: true, data: users });
});

// GET single user
app.get('/api/users/:id', (req, res) => {
    const user = users.find(u => u.id === parseInt(req.params.id));
    if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true, data: user });
});

// POST create user
app.post('/api/users', (req, res) => {
    const { name, email } = req.body;
    const newUser = {
        id: users.length + 1,
        name,
        email
    };
    users.push(newUser);
    res.status(201).json({ success: true, data: newUser });
});

// PUT update user
app.put('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const user = users.find(u => u.id === id);
    if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
    }
    Object.assign(user, req.body);
    res.json({ success: true, data: user });
});

app.listen(3000, () => console.log('Server running on port 3000'));''',
                    'practice_task': '''
                        <h3>Practice Projects:</h3>
                        <ol>
                            <li>Build a CRUD REST API</li>
                            <li>Implement authentication</li>
                            <li>Add pagination and filtering</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'REST API Tutorial', 'url': 'https://www.restapitutorial.com/', 'type': 'tutorial'},
                    ]
                }
            ],
            
            'Database': [
                {
                    'title': 'SQL Fundamentals',
                    'content': '''
                        <h2>SQL - Structured Query Language</h2>
                        <p>SQL is a standard language for managing and manipulating relational databases.</p>
                        <h3>Basic Operations (CRUD):</h3>
                        <ul>
                            <li><strong>CREATE:</strong> Insert data</li>
                            <li><strong>READ:</strong> Query data</li>
                            <li><strong>UPDATE:</strong> Modify data</li>
                            <li><strong>DELETE:</strong> Remove data</li>
                        </ul>
                        <h3>Key Clauses:</h3>
                        <ul>
                            <li>WHERE - Filter conditions</li>
                            <li>ORDER BY - Sort results</li>
                            <li>GROUP BY - Aggregate data</li>
                            <li>HAVING - Filter groups</li>
                            <li>LIMIT - Restrict results</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Common Queries:</h3>
                        <ol>
                            <li>Select all: SELECT * FROM users</li>
                            <li>Filter: SELECT * FROM users WHERE age > 21</li>
                            <li>Sort: SELECT * FROM users ORDER BY name ASC</li>
                            <li>Count: SELECT COUNT(*) FROM users</li>
                            <li>Group: SELECT city, COUNT(*) FROM users GROUP BY city</li>
                        </ol>
                    ''',
                    'code_snippet': '''-- Basic SELECT queries
SELECT * FROM users;
SELECT name, email FROM users WHERE age >= 18;
SELECT * FROM users ORDER BY created_at DESC LIMIT 10;

-- Aggregate functions
SELECT COUNT(*) as total_users FROM users;
SELECT AVG(price) as avg_price FROM products;
SELECT SUM(amount) as total_sales FROM orders;
SELECT MIN(price), MAX(price) FROM products;

-- GROUP BY with HAVING
SELECT department, AVG(salary) as avg_salary
FROM employees
GROUP BY department
HAVING AVG(salary) > 50000;

-- JOINs
SELECT orders.id, users.name, orders.total
FROM orders
INNER JOIN users ON orders.user_id = users.id;

-- Subquery
SELECT * FROM products
WHERE price > (SELECT AVG(price) FROM products);''',
                    'practice_task': '''
                        <h3>Practice Problems:</h3>
                        <ol>
                            <li>Find the second highest salary</li>
                            <li>Department highest salary</li>
                            <li>Duplicate emails</li>
                            <li>Rising temperature</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'SQL Practice', 'url': 'https://www.w3schools.com/sql/', 'type': 'tutorial'},
                        {'title': 'LeetCode SQL', 'url': 'https://leetcode.com/problemset/database/', 'type': 'practice'},
                    ]
                },
                {
                    'title': 'Database Indexing',
                    'content': '''
                        <h2>Database Indexing</h2>
                        <p>Indexes are data structures that improve the speed of data retrieval operations.</p>
                        <h3>Types of Indexes:</h3>
                        <ul>
                            <li><strong>B-Tree Index:</strong> Default, balanced tree</li>
                            <li><strong>Hash Index:</strong> Key-value lookups</li>
                            <li><strong>Composite Index:</strong> Multiple columns</li>
                            <li><strong>Unique Index:</strong> No duplicates</li>
                        </ul>
                        <h3>When to Index:</h3>
                        <ul>
                            <li>Columns in WHERE clause</li>
                            <li>Columns in JOIN conditions</li>
                            <li>Columns in ORDER BY</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>When NOT to Index:</h3>
                        <ol>
                            <li>Small tables</li>
                            <li>Frequently updated columns</li>
                            <li>Columns with low cardinality</li>
                        </ol>
                    ''',
                    'code_snippet': '''-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE UNIQUE INDEX idx_users_username ON users(username);
CREATE INDEX idx_orders_user_date ON orders(user_id, created_at);

-- Composite index
CREATE INDEX idx_products_cat_price ON products(category, price DESC);

-- Drop index
DROP INDEX idx_users_email;

-- Check query execution plan
EXPLAIN ANALYZE 
SELECT * FROM users 
WHERE email = 'john@example.com';

-- Partial index (PostgreSQL)
CREATE INDEX idx_active_users ON users(email)
WHERE status = 'active';''',
                    'practice_task': '''
                        <h3>Practice:</h3>
                        <ol>
                            <li>Analyze query performance with EXPLAIN</li>
                            <li>Create indexes for slow queries</li>
                            <li>Optimize a multi-join query</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Use The Index, Luke', 'url': 'https://use-the-index-luke.com/', 'type': 'tutorial'},
                    ]
                }
            ],
            
            'Behavioral': [
                {
                    'title': 'STAR Method for Interviews',
                    'content': '''
                        <h2>STAR Interview Method</h2>
                        <p>STAR is a structured method for answering behavioral interview questions.</p>
                        <h3>STAR Framework:</h3>
                        <ol>
                            <li><strong>S - Situation:</strong> Set the context</li>
                            <li><strong>T - Task:</strong> Explain your responsibility</li>
                            <li><strong>A - Action:</strong> Describe what you did</li>
                            <li><strong>R - Result:</strong> Share the outcome</li>
                        </ol>
                        <h3>Tips:</h3>
                        <ul>
                            <li>Be specific and concise</li>
                            <li>Use numbers and metrics</li>
                            <li>Focus on your actions</li>
                            <li>Learn from challenges</li>
                        </ul>
                    ''',
                    'examples': '''
                        <h3>Common Questions:</h3>
                        <ol>
                            <li>Tell me about a time you solved a difficult problem</li>
                            <li>Describe a time you showed leadership</li>
                            <li>Give an example of a goal you reached</li>
                            <li>Tell me about a time you made a mistake</li>
                            <li>Describe a time you worked with a difficult team member</li>
                        </ol>
                    ''',
                    'code_snippet': '''# Example STAR Response
# Question: "Tell me about a time you had to meet a tight deadline"

# S - Situation
"In my previous role as a software developer, we had a critical bug 
that was causing 30% of customer checkouts to fail."

# T - Task
"I was assigned to fix this bug within 24 hours before a major 
marketing campaign was scheduled to launch."

# A - Action
"I immediately gathered the team for an emergency meeting. We 
reproduced the issue and identified the root cause - a race 
condition in the payment processing module. I worked with the 
QA team to write comprehensive tests while my colleague fixed 
the code."

# R - Result
"We fixed the bug within 18 hours, tested thoroughly, and 
successfully deployed. The marketing campaign went live without 
any issues, resulting in 10,000 successful conversions and 
zero customer complaints about checkout failures."

# Key: Use numbers! (30%, 24 hours, 18 hours, 10,000, zero)''',
                    'practice_task': '''
                        <h3>Prepare These Stories:</h3>
                        <ol>
                            <li>Challenge/Problem solved</li>
                            <li>Leadership experience</li>
                            <li>Failure/Learning moment</li>
                            <li>Team conflict resolution</li>
                            <li>Time management</li>
                        </ol>
                    ''',
                    'resources': [
                        {'title': 'Interview Cake - Behavioral', 'url': 'https://www.interviewcake.com/behavioral-interview-questions', 'type': 'tutorial'},
                        {'title': 'Pramp Practice', 'url': 'https://www.pramp.com/', 'type': 'practice'},
                    ]
                }
            ]
        }
        
        # Return default template if topic not found
        return templates.get(topic, templates.get('default', templates['Data Structures']))

    def create_resources_for_lesson(self, lesson, resources_data):
        """Create lesson resources"""
        
        for resource in resources_data:
            LessonResource.objects.get_or_create(
                lesson=lesson,
                title=resource['title'],
                defaults={
                    'url': resource['url'],
                    'resource_type': resource.get('type', 'reference'),
                    'description': resource.get('description', '')
                }
            )
