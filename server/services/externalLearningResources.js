const https = require('https');
const { Content } = require('../models/Content');

const DOMAIN_DEFAULTS = {
  engineering: {
    subDomain: 'computer-science',
    topics: ['Data Structures', 'Algorithms', 'Database', 'Operating Systems', 'OOP']
  },
  management: {
    subDomain: 'business',
    topics: ['Strategy', 'Marketing', 'Finance', 'Operations']
  },
  science: {
    subDomain: 'general-science',
    topics: ['Mathematics', 'Physics', 'Chemistry']
  },
  commerce: {
    subDomain: 'commerce',
    topics: ['Accounting', 'Economics', 'Business Studies']
  },
  arts: {
    subDomain: 'humanities',
    topics: ['Critical Thinking', 'Communication', 'History']
  }
};

const CURATED_FALLBACK_RESOURCES = {
  engineering: {
    video: [
      {
        title: 'Data Structures Easy to Advanced Course - Full Tutorial from a Google Engineer',
        description: 'Comprehensive data structures course with practical coding examples.',
        url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
        topic: 'Data Structures',
        duration: 180
      },
      {
        title: 'Operating System Full Course',
        description: 'Core operating systems concepts explained from basics to advanced.',
        url: 'https://www.youtube.com/watch?v=26QPDBe-NB8',
        topic: 'Operating Systems',
        duration: 180
      },
      {
        title: 'DBMS Full Course',
        description: 'Database management systems complete lecture series for interviews and fundamentals.',
        url: 'https://www.youtube.com/watch?v=dl00fOOYLOM',
        topic: 'Database',
        duration: 240
      }
    ],
    pdf: [
      {
        title: 'Princeton COS226 - Introduction Notes (PDF)',
        description: 'Princeton lecture notes introducing algorithmic thinking and data structures.',
        url: 'https://www.cs.princeton.edu/courses/archive/spring20/cos226/lectures/01Intro.pdf',
        topic: 'Algorithms',
        content: 'Covers asymptotic analysis, problem solving strategy, and algorithmic modeling basics.',
        duration: 60
      },
      {
        title: 'Princeton COS226 - Stacks and Queues (PDF)',
        description: 'Structured notes for stack, queue, and linked-list based implementations.',
        url: 'https://www.cs.princeton.edu/courses/archive/spring20/cos226/lectures/03StacksAndQueues.pdf',
        topic: 'Data Structures',
        content: 'Focuses on LIFO/FIFO structures, runtime tradeoffs, and implementation details.',
        duration: 60
      },
      {
        title: 'Database Systems - Intro to Relational Databases (PDF)',
        description: 'Practical reference for relational models, SQL, indexing, and transactions.',
        url: 'https://www.cs.cmu.edu/~pavlo/courses/fall2013/static/slides/01-intro.pdf',
        topic: 'Database',
        content: 'Learn relational algebra, indexing, transactions, concurrency control, and query optimization.',
        duration: 75
      }
    ]
  }
};

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode < 200 || res.statusCode >= 300) {
            return reject(new Error(`HTTP ${res.statusCode}: ${body}`));
          }
          try {
            resolve(JSON.parse(body));
          } catch (err) {
            reject(new Error(`Invalid JSON response: ${err.message}`));
          }
        });
      })
      .on('error', reject);
  });
}

function parseIsoDurationToMinutes(isoDuration = '') {
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 30;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return Math.max(1, Math.round(hours * 60 + minutes + seconds / 60));
}

function mapDifficultyFromQuery(query = '') {
  const lower = query.toLowerCase();
  if (lower.includes('advanced')) return 'advanced';
  if (lower.includes('intermediate')) return 'intermediate';
  return 'beginner';
}

async function fetchYoutubeVideos({ query, maxResults = 3 }) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return [];

  const searchUrl =
    `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video` +
    `&maxResults=${encodeURIComponent(maxResults)}` +
    `&q=${encodeURIComponent(query)}` +
    `&key=${encodeURIComponent(apiKey)}`;

  const searchData = await httpGetJson(searchUrl);
  const videoIds = (searchData.items || [])
    .map((item) => item?.id?.videoId)
    .filter(Boolean);

  if (videoIds.length === 0) return [];

  const detailsUrl =
    `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,snippet` +
    `&id=${encodeURIComponent(videoIds.join(','))}` +
    `&key=${encodeURIComponent(apiKey)}`;

  const detailData = await httpGetJson(detailsUrl);
  return (detailData.items || []).map((item) => ({
    title: item?.snippet?.title || query,
    description: item?.snippet?.description || `YouTube resource for ${query}`,
    url: `https://www.youtube.com/watch?v=${item.id}`,
    topic: query.split(' ').slice(0, 3).join(' '),
    difficulty: mapDifficultyFromQuery(query),
    duration: parseIsoDurationToMinutes(item?.contentDetails?.duration),
    author: item?.snippet?.channelTitle || 'YouTube'
  }));
}

async function upsertResources(resources, domain, subDomain, type, defaultDifficulty) {
  for (const resource of resources) {
    const filter = {
      $or: [
        { url: resource.url },
        { title: resource.title, domain, type }
      ]
    };
    const payload = {
      title: resource.title,
      description: resource.description,
      type,
      domain,
      subDomain,
      topic: resource.topic,
      difficulty: resource.difficulty || defaultDifficulty,
      duration: resource.duration || 30,
      url: resource.url,
      content: resource.content,
      metadata: {
        author: resource.author || 'Aaroh AI Resource Hub',
        source: resource.source || (type === 'video' ? 'YouTube' : 'Open Educational Resource'),
        tags: resource.tags || [domain, resource.topic, type].filter(Boolean),
        language: 'english'
      },
      isActive: true
    };

    await Content.findOneAndUpdate(filter, payload, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
}

async function ensureDomainLearningResources({ domain, difficulty = 'beginner', weakTopics = [] }) {
  const config = DOMAIN_DEFAULTS[domain] || DOMAIN_DEFAULTS.engineering;
  const subDomain = config.subDomain;
  const topics = [...new Set([...(weakTopics || []), ...config.topics])].slice(0, 5);

  const fallback = CURATED_FALLBACK_RESOURCES[domain] || CURATED_FALLBACK_RESOURCES.engineering;
  await upsertResources(fallback.video, domain, subDomain, 'video', difficulty);
  await upsertResources(fallback.pdf, domain, subDomain, 'pdf', difficulty);

  if (!process.env.YOUTUBE_API_KEY) return;

  const fetchedVideos = [];
  for (const topic of topics) {
    try {
      const videos = await fetchYoutubeVideos({
        query: `${domain} ${topic} tutorial ${difficulty}`,
        maxResults: 2
      });
      fetchedVideos.push(...videos.map((v) => ({ ...v, topic })));
    } catch (error) {
      console.warn(`YouTube fetch failed for topic "${topic}":`, error.message);
    }
  }

  if (fetchedVideos.length > 0) {
    await upsertResources(fetchedVideos, domain, subDomain, 'video', difficulty);
  }
}

module.exports = {
  ensureDomainLearningResources
};
