from django.core.management.base import BaseCommand
from auth_app.models import (
    CourseDomain, CourseVideo, TheoryConcept, Course, CourseMaterial
)


class Command(BaseCommand):
    help = 'Populate learning hub with domains, videos, concepts, and courses'

    def handle(self, *args, **options):
        self.stdout.write("Starting to populate learning hub...")
        
        # Create domains
        domains = self._create_domains()
        
        # Create videos
        videos = self._create_videos()
        
        # Create theory concepts
        concepts = self._create_concepts()
        
        # Create courses with materials
        self._create_courses_with_materials(domains, videos, concepts)
        
        self.stdout.write(self.style.SUCCESS("✓ Learning hub populated successfully!"))

    def _create_domains(self):
        """Create domain categories"""
        domains_data = [
            {
                'name': 'Data Structures',
                'slug': 'data-structures',
                'description': 'Master arrays, linked lists, stacks, queues, trees, and graphs',
                'icon': 'fa-database',
                'color': '#3b82f6',
                'order': 1
            },
            {
                'name': 'Algorithms',
                'slug': 'algorithms',
                'description': 'Learn sorting, searching, dynamic programming, and graph algorithms',
                'icon': 'fa-code',
                'color': '#8b5cf6',
                'order': 2
            },
            {
                'name': 'System Design',
                'slug': 'system-design',
                'description': 'Design scalable systems, databases, and microservices',
                'icon': 'fa-project-diagram',
                'color': '#ec4899',
                'order': 3
            },
            {
                'name': 'Web Development',
                'slug': 'web-development',
                'description': 'Frontend, backend, and full-stack web technologies',
                'icon': 'fa-globe',
                'color': '#f59e0b',
                'order': 4
            },
            {
                'name': 'Database Design',
                'slug': 'database-design',
                'description': 'SQL, NoSQL, indexing, and database optimization',
                'icon': 'fa-server',
                'color': '#10b981',
                'order': 5
            },
            {
                'name': 'Behavioral',
                'slug': 'behavioral',
                'description': 'Communication, leadership, and problem-solving skills',
                'icon': 'fa-handshake',
                'color': '#f97316',
                'order': 6
            },
        ]

        domains = {}
        for domain_data in domains_data:
            domain, created = CourseDomain.objects.get_or_create(
                name=domain_data['name'],
                defaults={k: v for k, v in domain_data.items() if k != 'name'}
            )
            domains[domain_data['slug']] = domain
            if created:
                self.stdout.write(f"  ✓ Created domain: {domain.name}")

        return domains

    def _create_videos(self):
        """Create 20+ educational videos"""
        videos_data = [
            # Data Structures - 5 videos
            {
                'title': 'Arrays: Fundamentals & Operations',
                'description': 'Learn how arrays work, their time/space complexity, and common operations',
                'video_url': 'https://youtube.com/embed/9eHPRf0Hh08',
                'duration_minutes': 28,
                'key_topics': ['arrays', 'indexing', 'time complexity'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Linked Lists: Complete Guide',
                'description': 'Understand singly and doubly linked lists, insertion, deletion, and reversal',
                'video_url': 'https://youtube.com/embed/2NAQSHZvVvA',
                'duration_minutes': 35,
                'key_topics': ['linked lists', 'pointers', 'traversal'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Stacks & Queues in Action',
                'description': 'Master stack and queue data structures with real-world applications',
                'video_url': 'https://youtube.com/embed/vEv9h-E8xJw',
                'duration_minutes': 32,
                'key_topics': ['stacks', 'queues', 'LIFO', 'FIFO'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Trees: Binary Trees & BST',
                'description': 'Complete guide to binary trees, BST properties, and traversal methods',
                'video_url': 'https://youtube.com/embed/7zBcgI0aYeI',
                'duration_minutes': 41,
                'key_topics': ['binary trees', 'search trees', 'traversal'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Hash Tables & Hash Functions',
                'description': 'Learn how hash tables work, collision handling, and performance optimization',
                'video_url': 'https://youtube.com/embed/FHXakx43Y8U',
                'duration_minutes': 30,
                'key_topics': ['hash tables', 'hashing', 'collision'],
                'difficulty': 'intermediate'
            },

            # Algorithms - 5 videos
            {
                'title': 'Sorting Algorithms: Complete Breakdown',
                'description': 'Bubble, selection, insertion, merge, quick, and counting sort explained',
                'video_url': 'https://youtube.com/embed/3YW-imV9gBw',
                'duration_minutes': 48,
                'key_topics': ['sorting', 'bubble sort', 'merge sort', 'quick sort'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Binary Search & Two Pointers',
                'description': 'Master binary search and two-pointer technique with interview problems',
                'video_url': 'https://youtube.com/embed/dRaXD8DEqCE',
                'duration_minutes': 38,
                'key_topics': ['binary search', 'two pointers', 'searching'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Dynamic Programming Mastery',
                'description': 'Learn DP concepts: memoization, tabulation, and classic DP problems',
                'video_url': 'https://youtube.com/embed/aPQY3tEKwF8',
                'duration_minutes': 52,
                'key_topics': ['dynamic programming', 'memoization', 'optimization'],
                'difficulty': 'hard'
            },
            {
                'title': 'Graph Algorithms: DFS & BFS',
                'description': 'Depth-first and breadth-first search with applications and interview problems',
                'video_url': 'https://youtube.com/embed/bD52VIjMAow',
                'duration_minutes': 44,
                'key_topics': ['graphs', 'DFS', 'BFS', 'traversal'],
                'difficulty': 'hard'
            },
            {
                'title': 'Shortest Paths: Dijkstra & Bellman-Ford',
                'description': 'Find shortest paths in graphs using Dijkstra and Bellman-Ford algorithms',
                'video_url': 'https://youtube.com/embed/9F622fMqY0o',
                'duration_minutes': 40,
                'key_topics': ['shortest path', 'dijkstra', 'weighted graphs'],
                'difficulty': 'hard'
            },

            # System Design - 4 videos
            {
                'title': 'System Design Fundamentals',
                'description': 'Scalability, load balancing, caching, and distributed systems basics',
                'video_url': 'https://youtube.com/embed/xpDnVSmNFwY',
                'duration_minutes': 55,
                'key_topics': ['scalability', 'load balancing', 'caching'],
                'difficulty': 'hard'
            },
            {
                'title': 'Database Design & Normalization',
                'description': 'Design efficient databases, understand normalization and relationships',
                'video_url': 'https://youtube.com/embed/1xo8aYwFM6w',
                'duration_minutes': 45,
                'key_topics': ['database design', 'normalization', 'SQL'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'Microservices Architecture',
                'description': 'Build distributed systems with microservices, APIs, and message queues',
                'video_url': 'https://youtube.com/embed/l8CQHQ1AGwg',
                'duration_minutes': 48,
                'key_topics': ['microservices', 'APIs', 'messaging'],
                'difficulty': 'hard'
            },
            {
                'title': 'Caching Strategies & CDN',
                'description': 'Cache invalidation, consistent hashing, and content delivery networks',
                'video_url': 'https://youtube.com/embed/p6Eg3i7uvWc',
                'duration_minutes': 38,
                'key_topics': ['caching', 'CDN', 'consistent hashing'],
                'difficulty': 'hard'
            },

            # Web Development - 4 videos
            {
                'title': 'React Fundamentals & Hooks',
                'description': 'Components, JSX, hooks (useState, useEffect), state management',
                'video_url': 'https://youtube.com/embed/Ke90Tje7VS0',
                'duration_minutes': 50,
                'key_topics': ['React', 'hooks', 'components'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Node.js & Express.js Basics',
                'description': 'Build backend with Node.js and Express, routing, middleware, and APIs',
                'video_url': 'https://youtube.com/embed/SccSCuHhOlI',
                'duration_minutes': 44,
                'key_topics': ['Node.js', 'Express', 'APIs'],
                'difficulty': 'beginner'
            },
            {
                'title': 'REST APIs & Web Security',
                'description': 'Design RESTful APIs, authentication, authorization, and security headers',
                'video_url': 'https://youtube.com/embed/yPfZ0NcFO8Q',
                'duration_minutes': 42,
                'key_topics': ['REST', 'security', 'authentication'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'CSS Layout: Flexbox & Grid',
                'description': 'Master responsive layouts with Flexbox and CSS Grid',
                'video_url': 'https://youtube.com/embed/0xF6nlDBNS4',
                'duration_minutes': 36,
                'key_topics': ['CSS', 'Flexbox', 'Grid'],
                'difficulty': 'beginner'
            },

            # Database Design - 2 videos
            {
                'title': 'SQL Query Optimization',
                'description': 'Write efficient SQL queries, indexing strategies, and explain plans',
                'video_url': 'https://youtube.com/embed/W8hOa-jH-K0',
                'duration_minutes': 40,
                'key_topics': ['SQL', 'indexing', 'optimization'],
                'difficulty': 'intermediate'
            },
            {
                'title': 'NoSQL Databases: MongoDB & Redis',
                'description': 'Learn document databases, key-value stores, and when to use them',
                'video_url': 'https://youtube.com/embed/l6-cRXF_vAo',
                'duration_minutes': 38,
                'key_topics': ['MongoDB', 'Redis', 'NoSQL'],
                'difficulty': 'intermediate'
            },

            # Behavioral - 2 videos  
            {
                'title': 'Behavioral Interview Mastery',
                'description': 'STAR method, storytelling, and how to answer behavioral questions',
                'video_url': 'https://youtube.com/embed/tDkZ1t-gEd0',
                'duration_minutes': 46,
                'key_topics': ['STAR', 'behavioral', 'communication'],
                'difficulty': 'beginner'
            },
            {
                'title': 'Negotiation & Offer Skills',
                'description': 'Negotiation tactics, discussing salary, and evaluating offers',
                'video_url': 'https://youtube.com/embed/km2Hd_xIZwM',
                'duration_minutes': 35,
                'key_topics': ['negotiation', 'salary', 'soft skills'],
                'difficulty': 'intermediate'
            },
        ]

        videos = {}
        for i, video_data in enumerate(videos_data, 1):
            video, created = CourseVideo.objects.get_or_create(
                title=video_data['title'],
                defaults=video_data
            )
            videos[i] = video
            if created:
                self.stdout.write(f"  ✓ Created video: {video.title}")

        return videos

    def _create_concepts(self):
        """Create 30+ theory concepts"""
        concepts_data = [
            # Data Structures - 8 concepts
            {
                'title': 'Array Basics & Access',
                'description': 'Arrays are fixed-size collections of elements',
                'detailed_explanation': 'Arrays store elements in contiguous memory. Accessing an element by index takes O(1) time. Inserting/deleting in the middle takes O(n). Arrays are cache-friendly and great for random access.',
                'domain': 'Data Structures',
                'topic': 'Arrays',
                'difficulty': 'beginner',
                'code_example': 'arr = [1, 2, 3, 4]\narr[0]  # O(1) access\nprint(arr)  # [1, 2, 3, 4]',
                'real_world_examples': ['Database indexes', 'Image pixels', 'Music samples'],
                'importance_score': 9
            },
            {
                'title': 'Linked List Nodes & Pointers',
                'description': 'Linked lists use nodes with pointers to next elements',
                'detailed_explanation': 'Each node contains data and a pointer to the next node. Accessing by index is O(n), but insertion/deletion at known position is O(1). More flexible than arrays but less cache-friendly.',
                'domain': 'Data Structures',
                'topic': 'Linked Lists',
                'difficulty': 'beginner',
                'code_example': 'class Node:\n    def __init__(self, data):\n        self.data = data\n        self.next = None',
                'real_world_examples': ['Browser history', 'Music playlists', 'Undo functionality'],
                'importance_score': 8
            },
            {
                'title': 'Stack: LIFO Principle',
                'description': 'Stacks follow Last-In-First-Out ordering',
                'detailed_explanation': 'Push adds to top, Pop removes from top. LIFO means last element added is first removed. Common in DFS, expression evaluation, undo operations.',
                'domain': 'Data Structures',
                'topic': 'Stacks',
                'difficulty': 'beginner',
                'code_example': 'stack = []\nstack.append(1)  # push\nstack.pop()  # O(1)',
                'real_world_examples': ['Function call stack', 'Browser back button', 'Expression parsing'],
                'importance_score': 9
            },
            {
                'title': 'Queue: FIFO Principle',
                'description': 'Queues follow First-In-First-Out ordering',
                'detailed_explanation': 'Enqueue adds to rear, Dequeue removes from front. FIFO means first element added is first removed. Common in BFS, task scheduling.',
                'domain': 'Data Structures',
                'topic': 'Queues',
                'difficulty': 'beginner',
                'code_example': 'from collections import deque\nq = deque()\nq.append(1)  # enqueue\nq.popleft()  # O(1)',
                'real_world_examples': ['Print queue', 'Customer service lines', 'Message queues'],
                'importance_score': 8
            },
            {
                'title': 'Binary Search Tree Properties',
                'description': 'BST maintains sorted order for efficient searching',
                'detailed_explanation': 'For each node: left subtree < node < right subtree. Allows O(log n) search in balanced trees. Unbalanced trees degrade to O(n).',
                'domain': 'Data Structures',
                'topic': 'Trees',
                'difficulty': 'intermediate',
                'prerequisites': ['Binary Trees'],
                'code_example': 'class TreeNode:\n    def __init__(self, val):\n        self.val = val\n        self.left = self.right = None',
                'real_world_examples': ['File systems', 'Database indexes', 'Expression parsing'],
                'importance_score': 9
            },
            {
                'title': 'Hash Function & Collisions',
                'description': 'Hash functions map keys to array indices',
                'detailed_explanation': 'A good hash function distributes keys uniformly. Collisions occur when different keys hash to same index. Collision handling: chaining (linked lists) or open addressing (probing).',
                'domain': 'Data Structures',
                'topic': 'Hash Tables',
                'difficulty': 'intermediate',
                'code_example': 'hash_code = hash("key") % table_size\n# Collision handling with chaining:\nif collision: chain.append((key, value))',
                'real_world_examples': ['Dictionary', 'Database indexing', 'Cache lookup'],
                'importance_score': 8
            },
            {
                'title': 'Graph: Adjacency Matrix vs List',
                'description': 'Two ways to represent graphs',
                'detailed_explanation': 'Adjacency matrix: O(1) edge lookup, O(V²) space. Adjacency list: O(V+E) space, better for sparse graphs.',
                'domain': 'Data Structures',
                'topic': 'Graphs',
                'difficulty': 'intermediate',
                'code_example': 'adj_list = {0: [1,2], 1: [0,2], 2: [0,1]}\nmatrix = [[0,1,1],[1,0,1],[1,1,0]]',
                'real_world_examples': ['Social networks', 'Road networks', 'Web pages'],
                'importance_score': 8
            },
            {
                'title': 'Heap: Min & Max Heap',
                'description': 'Complete binary trees with heap property',
                'detailed_explanation': 'Min heap: parent < children. Max heap: parent > children. Insert/delete: O(log n). Find min/max: O(1). Used for priority queues.',
                'domain': 'Data Structures',
                'topic': 'Heap',
                'difficulty': 'intermediate',
                'code_example': 'import heapq\nheap = [3,2,4,1]\nheapq.heapify(heap)  # Creates min heap\nheapq.heappush(heap, 0)\nmin_val = heapq.heappop(heap)',
                'real_world_examples': ['Priority queues', 'Dijkstra algorithm', 'Heap sort'],
                'importance_score': 8
            },

            # Algorithms - 8 concepts
            {
                'title': 'Time Complexity: Big-O Notation',
                'description': 'Analyze algorithm efficiency using Big-O notation',
                'detailed_explanation': 'Big-O measures worst-case time complexity. Common: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ). Understanding helps choose right algorithm.',
                'domain': 'Algorithms',
                'topic': 'Analysis',
                'difficulty': 'beginner',
                'code_example': 'O(1): return arr[0]\nO(n): for i in arr\nO(n²): nested loops\nO(log n): binary search',
                'real_world_examples': ['Algorithm selection', 'Performance testing', 'Scalability'],
                'importance_score': 10
            },
            {
                'title': 'Bubble Sort: Simplest Algorithm',
                'description': 'Repeatedly swap adjacent elements if wrong order',
                'detailed_explanation': 'Time: O(n²), Space: O(1). Compares adjacent pairs, swaps if out of order. Simple but inefficient. Stable sort.',
                'domain': 'Algorithms',
                'topic': 'Sorting',
                'difficulty': 'beginner',
                'code_example': 'for i in range(n):\n    for j in range(n-1):\n        if arr[j] > arr[j+1]:\n            swap(arr, j, j+1)',
                'real_world_examples': ['Educational purposes', 'Nearly sorted data'],
                'importance_score': 6
            },
            {
                'title': 'Merge Sort: Divide & Conquer',
                'description': 'Divide array, sort halves, merge results',
                'detailed_explanation': 'Time: O(n log n) always, Space: O(n). Divide array in half recursively, merge sorted halves. Stable sort. Great for linked lists.',
                'domain': 'Algorithms',
                'topic': 'Sorting',
                'difficulty': 'intermediate',
                'code_example': 'def merge_sort(arr):\n    if len(arr) > 1:\n        mid = len(arr)//2\n        left, right = merge_sort(arr[:mid]), merge_sort(arr[mid:])\n        return merge(left, right)',
                'real_world_examples': ['External sorting', 'Counting inversions', 'Stable sorting'],
                'importance_score': 9
            },
            {
                'title': 'Quick Sort: Partitioning Approach',
                'description': 'Partition array and recursively sort partitions',
                'detailed_explanation': 'Time: O(n log n) avg, O(n²) worst, Space: O(log n). Choose pivot, partition around it, recurse. Not stable. Very fast in practice.',
                'domain': 'Algorithms',
                'topic': 'Sorting',
                'difficulty': 'intermediate',
                'code_example': 'def quick_sort(arr):\n    if len(arr) <= 1: return arr\n    pivot = arr[0]\n    left = [x for x in arr[1:] if x <= pivot]\n    right = [x for x in arr[1:] if x > pivot]\n    return quick_sort(left) + [pivot] + quick_sort(right)',
                'real_world_examples': ['Most sorting libraries', 'Average case efficiency'],
                'importance_score': 9
            },
            {
                'title': 'Binary Search: Logarithmic Speed',
                'description': 'Search sorted array by halving search space',
                'detailed_explanation': 'Time: O(log n), Space: O(1). Only works on sorted arrays. Eliminate half of remaining elements each iteration. Very efficient.',
                'domain': 'Algorithms',
                'topic': 'Searching',
                'difficulty': 'beginner',
                'code_example': 'def binary_search(arr, target):\n    left, right = 0, len(arr) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if arr[mid] == target: return mid\n        elif arr[mid] < target: left = mid + 1\n        else: right = mid - 1\n    return -1',
                'related_concepts': ['Two Pointers', 'Divide & Conquer'],
                'real_world_examples': ['Database searches', 'Library catalogs'],
                'importance_score': 10
            },
            {
                'title': 'Dynamic Programming: Optimal Substructure',
                'description': 'Break problem into overlapping subproblems',
                'detailed_explanation': 'Solve subproblems once, store results. Two approaches: memoization (top-down) and tabulation (bottom-up). Reduces exponential to polynomial time.',
                'domain': 'Algorithms',
                'topic': 'Dynamic Programming',
                'difficulty': 'hard',
                'code_example': '# Fibonacci with DP\ndp = [0] * n\ndp[1] = 1\nfor i in range(2, n):\n    dp[i] = dp[i-1] + dp[i-2]',
                'prerequisites': ['Recursion', 'Time Complexity'],
                'real_world_examples': ['Knapsack problem', 'Coin change', 'Edit distance'],
                'importance_score': 10
            },
            {
                'title': 'Recursion & Backtracking',
                'description': 'Function calls itself to solve subproblems',
                'detailed_explanation': 'Divide problem recursively. Base case stops recursion. Backtracking: explore all possibilities, undo on failure. O(n!) worst case.',
                'domain': 'Algorithms',
                'topic': 'Recursion',
                'difficulty': 'intermediate',
                'code_example': 'def permute(arr):\n    if len(arr) == 1: return [arr]\n    result = []\n    for perm in permute(arr[1:]):\n        for i in range(len(perm)+1):\n            result.append(perm[:i] + arr[0] + perm[i:])',
                'real_world_examples': ['Permutations', 'N-Queens', 'Sudoku solver'],
                'importance_score': 9
            },
            {
                'title': 'Greedy Algorithms: Local Optimal Choice',
                'description': 'Make locally optimal choice at each step',
                'detailed_explanation': 'Hope local choices lead to global optimum. Works for some problems (Dijkstra, MST) but not all. Faster than DP but not always correct.',
                'domain': 'Algorithms',
                'topic': 'Greedy',
                'difficulty': 'intermediate',
                'code_example': 'for item in sorted_items:\n    if can_fit(item): add_to_solution(item)',
                'real_world_examples': ['Activity selection', 'Huffman coding', 'Dijkstra'],
                'importance_score': 8
            },

            # System Design - 6 concepts
            {
                'title': 'Scalability: Horizontal vs Vertical',
                'description': 'Scale systems by adding resources',
                'detailed_explanation': 'Vertical: more power per server (limited). Horizontal: more servers (better). Horizontal requires load balancing and distributed state.',
                'domain': 'System Design',
                'topic': 'Scalability',
                'difficulty': 'hard',
                'real_world_examples': ['Database sharding', 'Web server farms', 'CDN networks'],
                'importance_score': 10
            },
            {
                'title': 'Load Balancing: Distribute Traffic',
                'description': 'Route requests across multiple servers',
                'detailed_explanation': 'Algorithms: Round-robin, least connections, IP hash, weighted. Prevent single point of failure. Can be hardware or software.',
                'domain': 'System Design',
                'topic': 'Scalability',
                'difficulty': 'hard',
                'real_world_examples': ['Nginx', 'HAProxy', 'Cloud load balancers'],
                'importance_score': 9
            },
            {
                'title': 'Caching: Speed Up Data Access',
                'description': 'Store frequently accessed data in fast storage',
                'detailed_explanation': 'Reduce database load. Cache invalidation strategies: TTL, LRU, write-through, write-back. Eviction policies critical for performance.',
                'domain': 'System Design',
                'topic': 'Caching',
                'difficulty': 'hard',
                'code_example': 'cache[key] = value  # O(1) lookup\n# Invalidation: time-based, event-based',
                'real_world_examples': ['Redis', 'Memcached', 'CDN caching'],
                'importance_score': 9
            },
            {
                'title': 'Database Indexing: Faster Queries',
                'description': 'Index columns for O(log n) lookup',
                'detailed_explanation': 'B-tree indexes most common. Trades write speed for read speed. Index on frequently searched columns. Avoid over-indexing.',
                'domain': 'System Design',
                'topic': 'Database',
                'difficulty': 'intermediate',
                'code_example': 'CREATE INDEX idx_email ON users(email);\nSELECT * FROM users WHERE email = \'test@example.com\';',
                'real_world_examples': ['Primary keys', 'Foreign keys', 'Search columns'],
                'importance_score': 9
            },
            {
                'title': 'Replication & Consistency',
                'description': 'Replicate data across multiple nodes',
                'detailed_explanation': 'Master-slave, master-master. Eventual consistency vs strong consistency. CAP theorem: choose 2 of 3 (Consistency, Availability, Partition tolerance).',
                'domain': 'System Design',
                'topic': 'Database',
                'difficulty': 'hard',
                'prerequisites': ['Database Basics'],
                'real_world_examples': ['Database replication', 'DNS replication', 'Distributed systems'],
                'importance_score': 9
            },
            {
                'title': 'Message Queues: Asynchronous Communication',
                'description': 'Decouple services with event-driven architecture',
                'detailed_explanation': 'Producer sends message to queue. Consumer processes asynchronously. Improves scalability and fault tolerance. Examples: RabbitMQ, Kafka.',
                'domain': 'System Design',
                'topic': 'Architecture',
                'difficulty': 'hard',
                'real_world_examples': ['Email notifications', 'Log aggregation', 'Task queues'],
                'importance_score': 8
            },

            # Web Development - 4 concepts
            {
                'title': 'REST API Principles',
                'description': 'Design APIs using REST conventions',
                'detailed_explanation': 'Use HTTP methods (GET, POST, PUT, DELETE). Resource-oriented URLs. Stateless. Status codes for responses. JSON for data exchange.',
                'domain': 'Web Development',
                'topic': 'APIs',
                'difficulty': 'intermediate',
                'code_example': 'GET /api/users  # List users\nPOST /api/users  # Create user\nGET /api/users/123  # Get user\nPUT /api/users/123  # Update\nDELETE /api/users/123  # Delete',
                'real_world_examples': ['Twitter API', 'GitHub API', 'Stripe API'],
                'importance_score': 9
            },
            {
                'title': 'Authentication vs Authorization',
                'description': 'Verify user identity and control access',
                'detailed_explanation': 'Authentication: who you are (credentials, JWT, OAuth). Authorization: what you can do (roles, permissions). Use HTTPS always.',
                'domain': 'Web Development',
                'topic': 'Security',
                'difficulty': 'intermediate',
                'real_world_examples': ['JWT tokens', 'OAuth 2.0', 'Role-based access'],
                'importance_score': 10
            },
            {
                'title': 'React: Component Lifecycle & Hooks',
                'description': 'Understand component creation, update, destruction',
                'detailed_explanation': 'Functional components with hooks (useState, useEffect, useContext). Lifecycle: mount, update, unmount. Effects run on component changes.',
                'domain': 'Web Development',
                'topic': 'Frontend',
                'difficulty': 'intermediate',
                'code_example': 'function Component() {\n    const [count, setCount] = useState(0);\n    useEffect(() => {\n        // Side effect\n    }, [count]);\n    return <div>{count}</div>;\n}',
                'real_world_examples': ['State management', 'Data fetching', 'Side effects'],
                'importance_score': 9
            },
            {
                'title': 'CSS Responsive Design',
                'description': 'Adapt layouts to different screen sizes',
                'detailed_explanation': 'Media queries for breakpoints. Mobile-first approach. Flexbox and Grid for layouts. Relative units (em, %) vs absolute (px).',
                'domain': 'Web Development',
                'topic': 'Frontend',
                'difficulty': 'beginner',
                'code_example': '@media (max-width: 768px) {\n    .container { flex-direction: column; }\n}',
                'real_world_examples': ['Mobile apps', 'Tablet design', 'Desktop optimization'],
                'importance_score': 8
            },

            # Database - 2 concepts
            {
                'title': 'SQL Joins: Connect Multiple Tables',
                'description': 'Combine rows from multiple tables',
                'detailed_explanation': 'INNER JOIN (matching rows), LEFT JOIN (all from left), RIGHT JOIN (all from right), FULL OUTER JOIN (all rows). Foundation of relational databases.',
                'domain': 'Database Design',
                'topic': 'SQL Basics',
                'difficulty': 'beginner',
                'code_example': 'SELECT o.id, c.name FROM orders o\nINNER JOIN customers c ON o.customer_id = c.id',
                'real_world_examples': ['User orders', 'Product reviews', 'Team members'],
                'importance_score': 9
            },
            {
                'title': 'NoSQL Document Model',
                'description': 'Store semi-structured data in documents',
                'detailed_explanation': 'Flexible schema (JSON documents). No joins - embed related data. Horizontal scaling easier. Trade-offs with normalization.',
                'domain': 'Database Design',
                'topic': 'NoSQL',
                'difficulty': 'intermediate',
                'code_example': '{\n  "_id": ObjectId(),\n  "name": "John",\n  "emails": ["john@example.com"],\n  "profile": {"age": 25, "city": "NYC"}\n}',
                'real_world_examples': ['MongoDB', 'Firebase', 'DynamoDB'],
                'importance_score': 8
            },

            # Behavioral - 2 concepts
            {
                'title': 'STAR Method: Structure Your Stories',
                'description': 'Situation-Task-Action-Result framework',
                'detailed_explanation': 'Situation: Set context. Task: What was asked of you. Action: What you did. Result: Outcomes and lessons. Use metrics and quantifiable results.',
                'domain': 'Behavioral',
                'topic': 'Communication',
                'difficulty': 'beginner',
                'real_world_examples': ['Leadership questions', 'Conflict resolution', 'Failure handling'],
                'importance_score': 9
            },
            {
                'title': 'Handling Conflicts & Disagreements',
                'description': 'Show maturity in team dynamics',
                'detailed_explanation': 'Acknowledge different perspectives. Focus on goals, not egos. Find win-win solutions. Escalate when necessary. Shows leadership.',
                'domain': 'Behavioral',
                'topic': 'Soft Skills',
                'difficulty': 'intermediate',
                'real_world_examples': ['Team conflicts', 'Design decisions', 'Priority disagreements'],
                'importance_score': 8
            },
        ]

        concepts = {}
        for i, concept_data in enumerate(concepts_data, 1):
            concept, created = TheoryConcept.objects.get_or_create(
                title=concept_data['title'],
                domain=concept_data['domain'],
                defaults=concept_data
            )
            concepts[i] = concept
            if created:
                self.stdout.write(f"  ✓ Created concept: {concept.title}")

        return concepts

    def _create_courses_with_materials(self, domains, videos, concepts):
        """Create comprehensive courses with videos and concepts"""
        courses_data = [
            # Data Structures Course
            {
                'title': 'Data Structures Fundamentals',
                'role': 'Software Engineer',
                'topic': 'Data Structures',
                'difficulty': 'beginner',
                'description': 'Master the fundamental building blocks of programming. Learn arrays, linked lists, stacks, queues, trees, and hash tables.',
                'duration_hours': 16,
                'lesson_count': 25,
                'materials': [
                    {'type': 'video', 'id': 1, 'order': 1},
                    {'type': 'concept', 'id': 1, 'order': 2},
                    {'type': 'concept', 'id': 2, 'order': 3},
                    {'type': 'video', 'id': 2, 'order': 4},
                    {'type': 'concept', 'id': 3, 'order': 5},
                    {'type': 'video', 'id': 3, 'order': 6},
                    {'type': 'concept', 'id': 4, 'order': 7},
                    {'type': 'video', 'id': 4, 'order': 8},
                    {'type': 'concept', 'id': 5, 'order': 9},
                    {'type': 'video', 'id': 5, 'order': 10},
                    {'type': 'concept', 'id': 6, 'order': 11},
                    {'type': 'concept', 'id': 7, 'order': 12},
                    {'type': 'concept', 'id': 8, 'order': 13},
                ]
            },
            # Algorithms Course
            {
                'title': 'Algorithms & Optimization',
                'role': 'Software Engineer',
                'topic': 'Algorithms',
                'difficulty': 'intermediate',
                'description': 'Learn sorting, searching, dynamic programming, and graph algorithms. Essential for coding interviews.',
                'duration_hours': 18,
                'lesson_count': 28,
                'materials': [
                    {'type': 'concept', 'id': 9, 'order': 1},
                    {'type': 'video', 'id': 6, 'order': 2},
                    {'type': 'concept', 'id': 10, 'order': 3},
                    {'type': 'concept', 'id': 11, 'order': 4},
                    {'type': 'video', 'id': 7, 'order': 5},
                    {'type': 'concept', 'id': 12, 'order': 6},
                    {'type': 'concept', 'id': 13, 'order': 7},
                    {'type': 'video', 'id': 8, 'order': 8},
                    {'type': 'concept', 'id': 14, 'order': 9},
                    {'type': 'concept', 'id': 15, 'order': 10},
                    {'type': 'video', 'id': 9, 'order': 11},
                    {'type': 'concept', 'id': 16, 'order': 12},
                ]
            },
            # System Design Course
            {
                'title': 'System Design Masterclass',
                'role': 'Senior Software Engineer',
                'topic': 'System Design',
                'difficulty': 'hard',
                'description': 'Design large-scale systems. Learn scalability, load balancing, databases, caching, and microservices.',
                'duration_hours': 20,
                'lesson_count': 22,
                'materials': [
                    {'type': 'video', 'id': 10, 'order': 1},
                    {'type': 'concept', 'id': 17, 'order': 2},
                    {'type': 'concept', 'id': 18, 'order': 3},
                    {'type': 'video', 'id': 11, 'order': 4},
                    {'type': 'concept', 'id': 19, 'order': 5},
                    {'type': 'video', 'id': 12, 'order': 6},
                    {'type': 'video', 'id': 13, 'order': 7},
                    {'type': 'concept', 'id': 20, 'order': 8},
                    {'type': 'concept', 'id': 21, 'order': 9},
                    {'type': 'concept', 'id': 22, 'order': 10},
                ]
            },
            # Web Development Course
            {
                'title': 'Full Stack Web Development',
                'role': 'Full Stack Developer',
                'topic': 'Web Development',
                'difficulty': 'beginner',
                'description': 'Learn frontend with React and backend with Node.js. Build complete web applications.',
                'duration_hours': 16,
                'lesson_count': 20,
                'materials': [
                    {'type': 'video', 'id': 14, 'order': 1},
                    {'type': 'concept', 'id': 23, 'order': 2},
                    {'type': 'video', 'id': 15, 'order': 3},
                    {'type': 'video', 'id': 16, 'order': 4},
                    {'type': 'concept', 'id': 24, 'order': 5},
                    {'type': 'concept', 'id': 25, 'order': 6},
                    {'type': 'video', 'id': 17, 'order': 7},
                    {'type': 'concept', 'id': 26, 'order': 8},
                ]
            },
            # Database Design Course
            {
                'title': 'Database Design & Optimization',
                'role': 'Data Engineer',
                'topic': 'Database Design',
                'difficulty': 'intermediate',
                'description': 'Master SQL, database design, indexing, and NoSQL databases.',
                'duration_hours': 14,
                'lesson_count': 18,
                'materials': [
                    {'type': 'video', 'id': 11, 'order': 1},
                    {'type': 'concept', 'id': 27, 'order': 2},
                    {'type': 'video', 'id': 18, 'order': 3},
                    {'type': 'concept', 'id': 28, 'order': 4},
                    {'type': 'video', 'id': 19, 'order': 5},
                ]
            },
            # Behavioral Course
            {
                'title': 'Behavioral Interview Preparation',
                'role': 'Any Role',
                'topic': 'Behavioral',
                'difficulty': 'beginner',
                'description': 'Learn how to ace behavioral interviews. Master storytelling, soft skills, and negotiation.',
                'duration_hours': 8,
                'lesson_count': 12,
                'materials': [
                    {'type': 'video', 'id': 20, 'order': 1},
                    {'type': 'concept', 'id': 29, 'order': 2},
                    {'type': 'concept', 'id': 30, 'order': 3},
                    {'type': 'video', 'id': 21, 'order': 4},
                ]
            },
        ]

        for course_data in courses_data:
            materials = course_data.pop('materials')
            course, created = Course.objects.get_or_create(
                title=course_data['title'],
                defaults=course_data
            )
            if created:
                self.stdout.write(f"  ✓ Created course: {course.title}")
                
                # Add materials to course
                for material_info in materials:
                    if material_info['type'] == 'video':
                        video = videos[material_info['id']]
                        CourseMaterial.objects.create(
                            course=course,
                            material_type='video',
                            video=video,
                            order=material_info['order']
                        )
                    else:
                        concept = concepts[material_info['id']]
                        CourseMaterial.objects.create(
                            course=course,
                            material_type='concept',
                            concept=concept,
                            order=material_info['order']
                        )
