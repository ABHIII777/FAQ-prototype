const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const MONGODB_URI = 'mongodb://localhost:27017/faq-prototype';

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('Connected!');

  // Drop database to start fresh
  await mongoose.connection.db.dropDatabase();
  console.log('Database cleared.');

  // Define Schemas
  const UserSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: { type: String, select: false },
    reputation: Number,
    badges: [String],
    savedFaqs: [mongoose.Schema.Types.ObjectId]
  }, { timestamps: true });

  const FAQSchema = new mongoose.Schema({
    title: String,
    description: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    category: String,
    tags: [String],
    difficulty: String,
    subject: String,
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    views: Number,
    acceptedAnswer: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer' }
  }, { timestamps: true });
  FAQSchema.index({ title: 'text', description: 'text' }, { weights: { title: 10, description: 3 } });

  const AnswerSchema = new mongoose.Schema({
    faq: { type: mongoose.Schema.Types.ObjectId, ref: 'FAQ' },
    description: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isAccepted: Boolean,
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer', default: null }
  }, { timestamps: true });

  const User = mongoose.model('User', UserSchema);
  const FAQ = mongoose.model('FAQ', FAQSchema);
  const Answer = mongoose.model('Answer', AnswerSchema);

  // Create Users
  const passwordHash = await bcrypt.hash('password123', 10);
  
  const alice = await User.create({
    username: 'alice_coder',
    email: 'alice@dev.com',
    password: passwordHash,
    reputation: 450,
    badges: ['Scholar', 'Expert'],
    savedFaqs: []
  });

  const bob = await User.create({
    username: 'bob_builder',
    email: 'bob@dev.com',
    password: passwordHash,
    reputation: 120,
    badges: ['Scholar'],
    savedFaqs: []
  });

  const charlie = await User.create({
    username: 'charlie_dev',
    email: 'charlie@dev.com',
    password: passwordHash,
    reputation: 85,
    badges: [],
    savedFaqs: []
  });

  const dave = await User.create({
    username: 'dave_systems',
    email: 'dave@dev.com',
    password: passwordHash,
    reputation: 520,
    badges: ['Scholar', 'Expert', 'Legend'],
    savedFaqs: []
  });

  console.log('Users created successfully.');

  // Create FAQs
  const faq1 = await FAQ.create({
    title: 'How to set up JWT Authentication in NestJS using Passport?',
    description: `I am building a backend using NestJS and Mongoose, and I want to secure my routes using JWT authentication. 

I know I need passport-jwt, but what is the recommended way to register JwtStrategy in a dynamic module and validate requests globally? Can someone provide a syntax-highlighted code sample?`,
    author: dave._id,
    category: 'NestJS',
    tags: ['nestjs', 'auth', 'jwt'],
    difficulty: 'intermediate',
    subject: 'Backend & APIs',
    upvotes: [alice._id, bob._id, charlie._id],
    downvotes: [],
    views: 142
  });

  const faq2 = await FAQ.create({
    title: 'Why is my React component re-rendering infinitely?',
    description: `I have a React component where I fetch data inside a useEffect hook. Every time the component mounts, it goes into an infinite loop of fetching.

Here is what my component looks like:
\`\`\`jsx
function Profile() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('/api/user')
      .then(res => res.json())
      .then(resData => setData(resData)); // Infinite Loop!
  });

  return <div>{data?.name}</div>;
}
\`\`\`
How do I stop this infinite render?`,
    author: bob._id,
    category: 'React',
    tags: ['react', 'hooks', 'state'],
    difficulty: 'beginner',
    subject: 'React Ecosystem',
    upvotes: [charlie._id],
    downvotes: [],
    views: 89
  });

  const faq3 = await FAQ.create({
    title: 'How does indexing improve performance in MongoDB?',
    description: `I am running queries on a collection containing 10 million documents. Queries filtering by a non-indexed field are taking over 5 seconds.

How do indexes actually work under the hood in MongoDB? Is it a B-tree structure, and when should I avoid creating too many indexes?`,
    author: alice._id,
    category: 'MongoDB',
    tags: ['mongodb', 'indexes', 'performance'],
    difficulty: 'advanced',
    subject: 'Databases',
    upvotes: [dave._id, bob._id],
    downvotes: [],
    views: 210
  });

  const faq4 = await FAQ.create({
    title: 'What is the difference between Server Components and Client Components in Next.js App Router?',
    description: `I am transitioning from Pages Router to App Router in Next.js. I'm confused about when to use React Server Components (RSC) versus Client Components (using \`'use client'\`).

What are the performance implications, and how do they share state? Can I call DB queries directly inside Server Components?`,
    author: bob._id,
    category: 'Next.js',
    tags: ['nextjs', 'rsc', 'performance'],
    difficulty: 'intermediate',
    subject: 'React Ecosystem',
    upvotes: [alice._id, dave._id],
    downvotes: [],
    views: 115
  });

  const faq5 = await FAQ.create({
    title: 'How do I style dynamic themes (Light/Dark mode) cleanly in Tailwind CSS v4?',
    description: `With Tailwind CSS v4, the configuration is written inside the CSS file using \`@theme\` rather than \`tailwind.config.js\`. 

What is the recommended way to support dark/light modes using CSS variables and theme overrides in v4?`,
    author: charlie._id,
    category: 'Tailwind CSS',
    tags: ['tailwind', 'css', 'darkmode'],
    difficulty: 'beginner',
    subject: 'Frontend (UI/UX)',
    upvotes: [alice._id, bob._id],
    downvotes: [],
    views: 56
  });

  const faq6 = await FAQ.create({
    title: 'How to resolve "JavaScript heap out of memory" errors during Vite build?',
    description: `When running \`npm run build\` on our React dashboard app with Vite, the build process crashes halfway with a heap out of memory error. 

We are using TypeScript and have many assets. How can we optimize memory usage or allocate more memory to Node?`,
    author: dave._id,
    category: 'Vite',
    tags: ['vite', 'build', 'performance'],
    difficulty: 'advanced',
    subject: 'DevOps & Tooling',
    upvotes: [alice._id, bob._id, charlie._id],
    downvotes: [],
    views: 188
  });

  console.log('FAQs created successfully.');

  // Create Answers
  
  // Answer for NestJS auth (FAQ 1)
  const answer1 = await Answer.create({
    faq: faq1._id,
    author: alice._id,
    upvotes: [dave._id, charlie._id],
    downvotes: [],
    isAccepted: false,
    description: `Here is the clean configuration for NestJS JWT Auth:

### 1. Install dependencies
\`\`\`bash
npm install @nestjs/jwt passport-jwt @types/passport-jwt passport @nestjs/passport
\`\`\`

### 2. Configure JwtStrategy
Create \`jwt.strategy.ts\`:
\`\`\`typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'super-secret-key-change-this',
    });
  }

  async validate(payload: any) {
    return { userId: payload.sub, username: payload.username };
  }
}
\`\`\`

### 3. Register Guard globally
In \`app.module.ts\`, you can register the strategy and guard.`
  });

  // Reply to Alice's answer
  await Answer.create({
    faq: faq1._id,
    author: bob._id,
    upvotes: [alice._id],
    downvotes: [],
    isAccepted: false,
    parentId: answer1._id,
    description: `Awesome write-up @alice_coder! This code compiles perfectly in NestJS v11 and solved my authentication issues.`
  });

  // Answer for React infinite render (FAQ 2)
  const answer2 = await Answer.create({
    faq: faq2._id,
    author: alice._id,
    upvotes: [bob._id, dave._id],
    downvotes: [],
    isAccepted: true,
    description: `The issue is that you did not specify a **dependency array** in your \`useEffect\` hook. 

When you call \`useEffect(callback)\` without an array, it runs on **every render**. Inside the callback, you update the state using \`setData()\`. Since state updates trigger a re-render, React re-renders the component, which triggers the \`useEffect\` again, resulting in an infinite render loop.

### How to Fix
Add an empty dependency array \`[]\` as the second argument so the effect runs **only once** on mount:

\`\`\`jsx
useEffect(() => {
  fetch('/api/user')
    .then(res => res.json())
    .then(resData => setData(resData));
}, []); // <-- Empty array stops the infinite loop
\`\`\`
If you want to refetch whenever a specific ID changes, add that ID to the array: \`[userId]\`.`
  });

  // Mark answer2 as accepted in faq2
  faq2.acceptedAnswer = answer2._id;
  await faq2.save();

  // Answer for MongoDB Indexing (FAQ 3)
  const answer3 = await Answer.create({
    faq: faq3._id,
    author: dave._id,
    upvotes: [alice._id, charlie._id],
    downvotes: [],
    isAccepted: true,
    description: `MongoDB indexes use B-Tree data structures under the hood. 

Without an index, MongoDB must perform a **collection scan** (scanning every single document in the collection) to find matching documents. With an index, MongoDB traverses the B-Tree in logarithmic time $O(\\log N)$ to find the matching references, which is extremely fast.

### When to Avoid Indexes
- **High Write-to-Read Ratio:** Every insert, update, and delete requires updating the index B-Trees. Too many indexes slow down writes.
- **Low Cardinality Fields:** Creating an index on a boolean field (like \`isActive\`) is usually not helpful as it doesn't filter the data set efficiently.`
  });

  faq3.acceptedAnswer = answer3._id;
  await faq3.save();

  // Answer for Next.js Server/Client Components (FAQ 4)
  const answer4 = await Answer.create({
    faq: faq4._id,
    author: alice._id,
    upvotes: [bob._id, dave._id],
    downvotes: [],
    isAccepted: true,
    description: `Yes, you can absolutely make database queries, fetch APIs, or read files directly inside React Server Components! Since they execute only on the server, you can mark the component function as \`async\` and write asynchronous code.

### Core Differences
1. **Execution Env:** Server Components run only on the server. Client Components run on the server (prerendering) and hydrate on the client.
2. **State & Effects:** Only Client Components can use \`useState\`, \`useReducer\`, or \`useEffect\`.
3. **Data Fetching:** Server Components can fetch data directly (async/await) without client-side fetches.

### Example Server Component
\`\`\`tsx
// app/page.tsx
import { db } from '@/lib/db';

export default async function Page() {
  const items = await db.query('SELECT * FROM items'); // Directly query DB!
  return (
    <div>
      {items.map(item => <p key={item.id}>{item.name}</p>)}
    </div>
  );
}
\`\`\``
  });

  faq4.acceptedAnswer = answer4._id;
  await faq4.save();

  // Answer for Tailwind CSS v4 Themes (FAQ 5)
  const answer5 = await Answer.create({
    faq: faq5._id,
    author: dave._id,
    upvotes: [charlie._id],
    downvotes: [],
    isAccepted: true,
    description: `Tailwind v4 deprecates the JS configuration file in favor of a CSS-first configuration. You define your theme variables inside the \`@theme\` directive in your main CSS file.

For dark mode, the recommended pattern is to override these variables inside the \`.dark\` selector wrapper:

\`\`\`css
@import "tailwindcss";

@theme {
  --color-bg-primary: #ffffff;
  --color-text-primary: #000000;
}

/* Dark mode overrides */
.dark {
  --color-bg-primary: #121212;
  --color-text-primary: #f3f4f6;
}
\`\`\`

Now, you can style your elements using \`bg-bg-primary text-text-primary\`. When you toggle the class \`dark\` on the root element (\`<html>\` or \`<body>\`), Tailwind will dynamically use the dark mode variable values.`
  });

  faq5.acceptedAnswer = answer5._id;
  await faq5.save();

  // Answer for Vite memory issue (FAQ 6)
  const answer6 = await Answer.create({
    faq: faq6._id,
    author: bob._id,
    upvotes: [dave._id],
    downvotes: [],
    isAccepted: true,
    description: `This is a common issue with large TypeScript projects. TypeScript type checking (\`tsc\`) or generating source maps is memory intensive.

### Solution 1: Allocate more memory
You can increase Node's memory limit using the \`--max-old-space-size\` flag. Modify your \`package.json\` build script:
\`\`\`json
"build": "NODE_OPTIONS='--max-old-space-size=4096' tsc -b && vite build"
\`\`\`

### Solution 2: Disable sourcemaps in production
If you don't need source maps for production debugging, disable them in \`vite.config.ts\`:
\`\`\`typescript
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    sourcemap: false, // Disables memory-heavy source map generation
  },
});
\`\`\``
  });

  faq6.acceptedAnswer = answer6._id;
  await faq6.save();

  console.log('Answers and replies created successfully.');
  console.log('Seeding complete! Closing connection...');
  await mongoose.disconnect();
  console.log('Done!');
}

seed().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});
