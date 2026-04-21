import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Seed categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'psychology' },
      update: {},
      create: { slug: 'psychology', label: 'Psychology', iconName: 'brain', colorHex: '#9B59B6', isPrimary: true, sortOrder: 1 },
    }),
    prisma.category.upsert({
      where: { slug: 'health' },
      update: {},
      create: { slug: 'health', label: 'Health & Fitness', iconName: 'heart', colorHex: '#2ECC71', isPrimary: true, sortOrder: 2 },
    }),
    prisma.category.upsert({
      where: { slug: 'money' },
      update: {},
      create: { slug: 'money', label: 'Money & Life', iconName: 'trending-up', colorHex: '#F39C12', isPrimary: true, sortOrder: 3 },
    }),
    prisma.category.upsert({
      where: { slug: 'current-events' },
      update: {},
      create: { slug: 'current-events', label: 'Current Events', iconName: 'globe', colorHex: '#3498DB', isPrimary: true, sortOrder: 4 },
    }),
    prisma.category.upsert({
      where: { slug: 'self-growth' },
      update: {},
      create: { slug: 'self-growth', label: 'Self-Growth', iconName: 'arrow-up', colorHex: '#E74C3C', isPrimary: true, sortOrder: 5 },
    }),
    prisma.category.upsert({
      where: { slug: 'society' },
      update: {},
      create: { slug: 'society', label: 'Society & Culture', iconName: 'users', colorHex: '#1ABC9C', isPrimary: false, sortOrder: 6 },
    }),
    prisma.category.upsert({
      where: { slug: 'science' },
      update: {},
      create: { slug: 'science', label: 'Science & STEM', iconName: 'zap', colorHex: '#16A085', isPrimary: false, sortOrder: 7 },
    }),
  ])

  const psychologyId = categories[0].id
  const healthId = categories[1].id
  const moneyId = categories[2].id
  const selfGrowthId = categories[4].id

  // Seed sample content
  await prisma.contentItem.createMany({
    skipDuplicates: true,
    data: [
      {
        categoryId: psychologyId,
        cardType: 'insight',
        title: 'Why your brain lies to you about how busy you are',
        summary: 'Feeling busy and being productive are neurologically distinct states. Your brain treats busyness as a proxy for importance — a cognitive shortcut that usually misfires.',
        keyPhrase: 'busyness ≠ productivity',
        trustLabel: 'analysis',
        trustScore: 0.82,
        publishState: 'published',
        publishedAt: new Date(),
        gradientConfig: { start: '#4A1882', end: '#1A0A3A', angle: 135, iconName: 'brain' },
        layers: [
          { layer: 1, type: 'hook', content: { type: 'hook', headline: 'Why your brain lies to you about how busy you are' } },
          { layer: 2, type: 'answer', content: { type: 'answer', text: 'Feeling busy and being productive are neurologically distinct states. Your brain treats busyness as a proxy for importance — a cognitive shortcut that usually misfires.', keyPhrase: 'busyness ≠ productivity' } },
          { layer: 3, type: 'breakdown', content: { type: 'breakdown', slides: [
            { title: 'The busyness trap', body: 'Our brains evolved to equate activity with survival. In modern life, this translates into filling calendars as a way of feeling valuable.' },
            { title: 'The neuroscience', body: 'Busyness activates the dopamine system just like real achievement. The reward signal is nearly identical — which is why it\'s so easy to confuse the two.' },
            { title: 'The signal failure', body: 'The most productive people often appear less busy. Deep work requires mental spaciousness that\'s incompatible with constant task-switching.' },
          ]}},
          { layer: 4, type: 'deepdive', content: { type: 'deepdive', sections: [
            { heading: 'What this really means', body: 'The distinction between busyness and productivity isn\'t just philosophical — it shows up in brain scans. Busy-mode activates the brain\'s default mode network differently than focused-mode work. Chronic busyness can actually impair the deep focus required for meaningful output.' },
            { heading: 'What people get wrong', body: 'Most people treat their calendar as a to-do list. But research on high performers consistently shows they protect large blocks of unscheduled time. Elon Musk, Cal Newport, and research on Nobel laureates all point to the same pattern: depth requires emptiness around it.' },
            { heading: 'What you can do', body: 'Audit your last week. For each "busy" block, ask: did this produce something that wouldn\'t exist otherwise? If not, you were probably experiencing busyness, not productivity.' },
          ]}},
        ],
        sources: [{ name: 'Cal Newport, Deep Work', url: null, type: 'academic', qualityScore: 4 }],
        tags: ['productivity', 'neuroscience', 'focus'],
      },
      {
        categoryId: healthId,
        cardType: 'myth_fact',
        title: 'The "8 glasses of water a day" rule has no scientific basis',
        summary: 'The famous hydration rule was never supported by clinical evidence. Actual hydration needs vary dramatically by body size, activity, climate, and diet.',
        keyPhrase: 'your thirst is accurate',
        trustLabel: 'fact',
        trustScore: 0.91,
        publishState: 'published',
        publishedAt: new Date(),
        gradientConfig: { start: '#0F5132', end: '#0A1F14', angle: 135, iconName: 'droplet' },
        layers: [
          { layer: 1, type: 'hook', content: { type: 'hook', headline: 'The "8 glasses of water a day" rule has no scientific basis' } },
          { layer: 2, type: 'answer', content: { type: 'answer', text: 'The famous hydration rule was never supported by clinical evidence. Actual hydration needs vary dramatically by body size, activity, climate, and diet.', keyPhrase: 'your thirst is accurate' } },
          { layer: 3, type: 'breakdown', content: { type: 'breakdown', slides: [
            { title: 'Where it came from', body: 'A 1945 US Food and Nutrition Board recommendation said people need ~2.5L daily — but it also noted that "most of this quantity is contained in prepared foods." The second part was universally ignored.' },
            { title: 'What science says', body: 'Healthy adults with functioning kidneys regulate hydration through thirst. Forcing extra water beyond thirst has no documented health benefit for most people.' },
            { title: 'When it does matter', body: 'Athletes, elderly people, those in hot climates, and people with certain conditions genuinely benefit from active monitoring. For the average healthy adult, drinking when thirsty is sufficient.' },
          ]}},
          { layer: 4, type: 'deepdive', content: { type: 'deepdive', sections: [
            { heading: 'The full story', body: 'Dr. Heinz Valtin published a comprehensive 2002 review in the American Journal of Physiology that found no scientific evidence supporting the 8×8 rule. The myth persisted partly through marketing by the bottled water industry.' },
          ]}},
        ],
        sources: [{ name: 'American Journal of Physiology, 2002', url: null, type: 'academic', qualityScore: 5 }],
        tags: ['health', 'nutrition', 'myths'],
      },
      {
        categoryId: moneyId,
        cardType: 'insight',
        title: 'Why most people stay poor: they optimize income, not net worth',
        summary: 'Income is what you earn. Net worth is what you keep. Most financial advice focuses on the wrong number — and it explains why high earners often have nothing saved.',
        keyPhrase: 'income ≠ wealth',
        trustLabel: 'analysis',
        trustScore: 0.85,
        publishState: 'published',
        publishedAt: new Date(),
        gradientConfig: { start: '#7A3F00', end: '#2A1400', angle: 135, iconName: 'dollar-sign' },
        layers: [
          { layer: 1, type: 'hook', content: { type: 'hook', headline: 'Why most people stay poor: they optimize income, not net worth' } },
          { layer: 2, type: 'answer', content: { type: 'answer', text: 'Income is what you earn. Net worth is what you keep. Most financial advice focuses on the wrong number — and it explains why high earners often have nothing saved.', keyPhrase: 'income ≠ wealth' } },
          { layer: 3, type: 'breakdown', content: { type: 'breakdown', slides: [
            { title: 'Lifestyle inflation', body: 'Every time income rises, spending rises to match. This is called lifestyle inflation, and it is the primary mechanism that keeps high earners poor.' },
            { title: 'The wealth gap', body: 'A doctor earning $400K with $50K in savings has less wealth than a teacher earning $60K with $300K invested. Income is a speed. Net worth is a destination.' },
            { title: 'The right metric', body: 'Track your savings rate (% of income saved), not your income level. At a 50% savings rate, every year of work funds a year of freedom. At 10%, you need 40+ years to retire.' },
          ]}},
          { layer: 4, type: 'deepdive', content: { type: 'deepdive', sections: [
            { heading: 'The math of savings rate', body: '"The Shockingly Simple Math Behind Early Retirement" (MMM, 2012) showed that at a 10% savings rate you need 43 years to retire. At 50%, just 17 years. The income level barely matters — the rate does.' },
          ]}},
        ],
        sources: [{ name: 'The Millionaire Next Door, Stanley & Danko', url: null, type: 'journalism', qualityScore: 4 }],
        tags: ['money', 'wealth', 'personal-finance'],
      },
      {
        categoryId: selfGrowthId,
        cardType: 'insight',
        title: 'The most dangerous phrase in your mental vocabulary is "I\'m not a morning person"',
        summary: 'Identity labels about time preferences become self-fulfilling. Research shows sleep chronotypes are real but far more malleable than people believe — and changing them is mostly a matter of consistency.',
        keyPhrase: 'identity drives behavior',
        trustLabel: 'analysis',
        trustScore: 0.78,
        publishState: 'published',
        publishedAt: new Date(),
        gradientConfig: { start: '#5A1A3A', end: '#1A0814', angle: 135, iconName: 'sunrise' },
        layers: [
          { layer: 1, type: 'hook', content: { type: 'hook', headline: 'The most dangerous phrase in your mental vocabulary is "I\'m not a morning person"' } },
          { layer: 2, type: 'answer', content: { type: 'answer', text: 'Identity labels about time preferences become self-fulfilling. Research shows sleep chronotypes are real but far more malleable than people believe — and changing them is mostly a matter of consistency.', keyPhrase: 'identity drives behavior' } },
          { layer: 3, type: 'breakdown', content: { type: 'breakdown', slides: [
            { title: 'What chronotypes actually are', body: 'Chronotypes (genetic morning/evening preferences) exist, but they explain only 50% of sleep timing variance. The rest is behavioral and environmental.' },
            { title: 'The identity trap', body: 'James Clear\'s research on habit change shows that identity-based beliefs are the strongest predictors of behavior. "I\'m not a morning person" is a self-reinforcing prophecy.' },
            { title: 'The shift protocol', body: 'Consistent wake time (even weekends) is the single most powerful tool for shifting circadian rhythm. Light exposure in the first 30 minutes accelerates adaptation by 2–3x.' },
          ]}},
          { layer: 4, type: 'deepdive', content: { type: 'deepdive', sections: [
            { heading: 'The science', body: 'Dr. Andrew Huberman\'s circadian rhythm research and Matt Walker\'s sleep studies both confirm: consistent wake time — not bedtime — anchors your circadian clock. The brain literally recalibrates around when you expose it to morning light.' },
          ]}},
        ],
        sources: [{ name: 'Atomic Habits, James Clear', url: null, type: 'academic', qualityScore: 4 }],
        tags: ['habits', 'sleep', 'identity', 'morning-routine'],
      },
    ],
  })

  console.log('Seed complete. Categories and sample content created.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
