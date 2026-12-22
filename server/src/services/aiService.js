/**
 * AI Assistance Service
 * Strictly scoped per the FYP Proposal:
 *   1. Proposal wording & academic clarity suggestions (NOT thesis writing)
 *   2. Initial task & milestone plan suggestions (10-week schedule)
 *
 * Uses Gemini API (GEMINI_API_KEY) or OpenAI API (OPENAI_API_KEY) if configured,
 * and falls back gracefully to a smart rule-based academic analyzer offline.
 */

function getProviderInfo() {
  if (process.env.GEMINI_API_KEY) {
    return { mode: 'live', provider: 'Google Gemini API', model: process.env.AI_MODEL || 'gemini-2.0-flash' };
  }
  if (process.env.OPENAI_API_KEY) {
    return { mode: 'live', provider: 'OpenAI API', model: process.env.AI_MODEL || 'gpt-4o-mini' };
  }
  return { mode: 'local', provider: 'Built-in Academic Assistant (Offline Mode)', model: 'rule-based-v1' };
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.AI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini API.');
  return JSON.parse(text);
}

async function callOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You are an academic FYP proposal assistant. Only help improve proposal wording and suggest initial planning milestones. Never write full thesis chapters or make academic approval decisions. Always reply with valid JSON.'
        },
        { role: 'user', content: prompt }
      ]
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from OpenAI API.');
  return JSON.parse(content);
}

function localImproveProposal({ text, section = 'abstract', tone = 'academic' }) {
  const raw = (text || '').trim();
  const wordCount = raw ? raw.split(/\s+/).length : 0;

  // Apply gentle academic wording refinements without fabricating research content
  const replacements = [
    [/\bvery good\b/gi, 'effective'],
    [/\ba lot of\b/gi, 'numerous'],
    [/\bbig problem\b/gi, 'significant challenge'],
    [/\bmake\b/gi, 'develop'],
    [/\bhelp\b/gi, 'assist'],
    [/\buse\b/gi, 'utilize'],
    [/\bshow\b/gi, 'demonstrate'],
    [/\bcheck\b/gi, 'evaluate'],
    [/\bfix\b/gi, 'resolve'],
    [/\bkeep track of\b/gi, 'systematically monitor'],
    [/\beasy to use\b/gi, 'user-friendly'],
    [/\breally\b/gi, 'significantly'],
    [/\bkind of\b/gi, 'moderately'],
    [/\bthings\b/gi, 'components'],
    [/\bstuff\b/gi, 'materials'],
    [/\bwe want to\b/gi, 'this project aims to'],
    [/\bi want to\b/gi, 'this project aims to'],
    [/\bthis app will\b/gi, 'the proposed platform will'],
    [/\bthe website will\b/gi, 'the proposed web-based system will']
  ];

  let improved = raw;
  const changesApplied = [];

  for (const [pattern, replacement] of replacements) {
    if (pattern.test(improved)) {
      const match = improved.match(pattern);
      changesApplied.push(`Replaced informal phrase "${match[0]}" with "${replacement}".`);
      improved = improved.replace(pattern, replacement);
    }
  }

  // Ensure sentence capitalization, fix a/an before vowel sounds, and ending period
  improved = improved.replace(/\s{2,}/g, ' ').replace(/\ba ([aeiou])/gi, 'an $1').trim();
  if (improved.length > 0) {
    improved = improved.charAt(0).toUpperCase() + improved.slice(1);
    if (!/[.!?]$/.test(improved)) improved += '.';
  }

  const tips = [];
  if (wordCount < 25) {
    tips.push(`This ${section} is quite brief (${wordCount} words). Consider specifying the target users, core problem, and expected outcome.`);
  } else if (wordCount > 220 && section === 'abstract') {
    tips.push(`This abstract is slightly long (${wordCount} words). Aim for 120–180 concise words covering problem, solution, technologies, and outcome.`);
  } else {
    tips.push(`Length looks appropriate for a proposal ${section} (${wordCount} words).`);
  }

  const lower = raw.toLowerCase();
  if (!/(student|supervisor|admin|user|faculty|patient|customer|organization|department)/.test(lower)) {
    tips.push('Explicitly name the primary users or stakeholders who will interact with the system.');
  }
  if (!/(web|mobile|system|platform|application|database|api|algorithm|model)/.test(lower)) {
    tips.push('Mention the technical nature of your deliverable (e.g., web-based platform, database-backed system).');
  }
  if (section === 'problemStatement' && !/(difficult|manual|fragment|lack|delay|error|challenge|inefficient|separate)/.test(lower)) {
    tips.push('Clearly articulate the pain points of the existing manual process (delays, scattered records, tracking errors).');
  }
  if (section === 'objectives' && !/(develop|design|implement|provide|enable|evaluate|maintain|integrate)/.test(lower)) {
    tips.push('Begin each objective with a strong measurable action verb such as "Develop", "Provide", "Enable", "Integrate", or "Evaluate".');
  }
  if (tone === 'concise') {
    tips.push('Tighten repeated phrasing by removing filler words such as "in order to" → "to".');
  }
  if (changesApplied.length === 0) {
    tips.push('No informal phrasing flags were detected. Your academic tone is already solid — review structure and specificity with your supervisor.');
  }

  const readabilityScore = Math.min(95, Math.max(62, 72 + (wordCount >= 30 ? 8 : 0) + (changesApplied.length > 0 ? 4 : 9)));

  return {
    improvedText: improved,
    summary: changesApplied.length > 0
      ? `Applied ${changesApplied.length} academic phrasing improvement(s) to your ${section}.`
      : `Reviewed your ${section} — tone is already formal; see structural suggestions below.`,
    suggestions: tips,
    changes: changesApplied,
    readabilityScore,
    disclaimer: 'AI suggestions are provided strictly to improve wording clarity. Students remain responsible for original content and supervisors make all academic review decisions.'
  };
}

function localSuggestMilestones({ title, description = '', technologies = '', weeks = 10 }) {
  const numWeeks = Math.min(16, Math.max(6, Number(weeks) || 10));
  const cleanTitle = (title || 'your FYP project').trim();
  const hasAI = /ai|ml|gemini|openai|nlp|machine learning/i.test(`${cleanTitle} ${description} ${technologies}`);
  const hasFirebase = /firebase|firestore|cloud/i.test(`${description} ${technologies}`);

  const baseDate = new Date();
  const due = (weekIndex) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + weekIndex * 7);
    return d.toISOString().split('T')[0];
  };

  const milestones = [
    {
      weekLabel: 'Week 1',
      title: 'Requirement gathering & scope definition',
      description: `Document core functional and non-functional requirements, user roles, and boundaries for "${cleanTitle}".`,
      deliverable: 'Approved project scope and SRS outline',
      priority: 'High',
      dueDate: due(1)
    },
    {
      weekLabel: 'Week 2',
      title: 'System analysis & interface planning',
      description: 'Draft use case diagrams, data flow/architecture diagram, and low-fidelity page wireframes.',
      deliverable: 'Use cases and UI wireframes',
      priority: 'High',
      dueDate: due(2)
    },
    {
      weekLabel: 'Week 3',
      title: `${hasFirebase ? 'Firebase / Database' : 'Database'} & project setup`,
      description: `Initialize repository, backend API structure, ${hasFirebase ? 'Cloud Firestore collections & security rules' : 'database schema'}, and frontend workspace.`,
      deliverable: 'Configured project skeleton & schema',
      priority: 'High',
      dueDate: due(3)
    },
    {
      weekLabel: 'Week 4–5',
      title: 'Frontend dashboard & module development',
      description: 'Implement responsive role-based views, navigation, forms, and status indicators.',
      deliverable: 'Functional UI for primary user roles',
      priority: 'High',
      dueDate: due(5)
    },
    {
      weekLabel: 'Week 6–7',
      title: 'Authentication & core backend integration',
      description: 'Connect sign-in/role protection, CRUD operations, file uploads, and review workflows to the database.',
      deliverable: 'End-to-end connected core features',
      priority: 'High',
      dueDate: due(7)
    },
    {
      weekLabel: numWeeks >= 10 ? 'Week 8' : `Week ${Math.max(4, numWeeks - 2)}`,
      title: hasAI ? 'AI-assisted module & document upload workflow' : 'Advanced features & reporting module',
      description: hasAI
        ? 'Integrate scoped AI suggestions API alongside document/chapter version uploads and feedback threads.'
        : 'Complete analytics, notifications, document uploads, and export features.',
      deliverable: hasAI ? 'AI suggestion & upload workflow' : 'Completed advanced modules',
      priority: 'Medium',
      dueDate: due(Math.max(4, numWeeks - 2))
    },
    {
      weekLabel: numWeeks >= 10 ? 'Week 9' : `Week ${Math.max(5, numWeeks - 1)}`,
      title: 'System testing, bug fixes & supervisor review',
      description: 'Test every user role workflow, edge case, validation rule, and incorporate supervisor feedback.',
      deliverable: 'Test report & refined build',
      priority: 'Medium',
      dueDate: due(Math.max(5, numWeeks - 1))
    },
    {
      weekLabel: `Week ${numWeeks}`,
      title: 'Final documentation, thesis polish & viva prep',
      description: 'Finalize thesis chapters (Introduction to Conclusion), prepare user manual, and rehearse demonstration.',
      deliverable: 'Final thesis report & presentation slides',
      priority: 'High',
      dueDate: due(numWeeks)
    }
  ];

  return {
    milestones,
    summary: `Generated an ${numWeeks}-week milestone roadmap tailored for "${cleanTitle}". Review dates and adjust with your supervisor before locking.`,
    disclaimer: 'This schedule is an initial planning suggestion. Final deadlines and milestones should be confirmed by your supervisor.'
  };
}

async function improveProposalText(payload) {
  const info = getProviderInfo();
  if (info.mode === 'live') {
    const prompt = `Improve the academic wording and clarity of the following FYP proposal ${payload.section || 'abstract'} in a ${payload.tone || 'academic'} tone.
Keep the original meaning intact. Do NOT invent fake statistics or write a thesis chapter.
Text:
"""
${payload.text}
"""
Respond strictly with JSON containing keys:
- improvedText (string)
- summary (string, 1 sentence)
- suggestions (array of 3-5 short actionable strings)
- changes (array of strings summarizing edits made)
- readabilityScore (number 1-100)`;

    try {
      const result = process.env.GEMINI_API_KEY
        ? await callGemini(prompt)
        : await callOpenAI(prompt);
      return {
        ...result,
        provider: info.provider,
        mode: 'live',
        disclaimer: 'AI suggestions are provided strictly to improve wording clarity. Students remain responsible for original content and supervisors make all academic review decisions.'
      };
    } catch (err) {
      const fallback = localImproveProposal(payload);
      return {
        ...fallback,
        provider: 'Built-in Academic Assistant (Fallback)',
        mode: 'local',
        notice: `Live AI API unavailable (${err.message}). Returned offline assistant suggestions.`
      };
    }
  }

  return {
    ...localImproveProposal(payload),
    provider: info.provider,
    mode: 'local'
  };
}

async function suggestMilestones(payload) {
  const info = getProviderInfo();
  if (info.mode === 'live') {
    const weeks = Math.min(16, Math.max(6, Number(payload.weeks) || 10));
    const prompt = `Generate an initial ${weeks}-week FYP task and milestone plan for this student project.
Project Title: ${payload.title}
Description: ${payload.description || 'Not provided'}
Technologies: ${payload.technologies || 'Not specified'}
Respond strictly with JSON containing:
- summary (string)
- milestones (array of 6-8 objects, each with: weekLabel, title, description, deliverable, priority ("High"|"Medium"|"Low"), offsetWeeks (number 1..${weeks}))`;

    try {
      const result = process.env.GEMINI_API_KEY
        ? await callGemini(prompt)
        : await callOpenAI(prompt);
      const base = new Date();
      const milestones = (result.milestones || []).map((m) => {
        const d = new Date(base);
        d.setDate(d.getDate() + (Number(m.offsetWeeks) || 1) * 7);
        return {
          weekLabel: m.weekLabel,
          title: m.title,
          description: m.description,
          deliverable: m.deliverable,
          priority: ['High', 'Medium', 'Low'].includes(m.priority) ? m.priority : 'Medium',
          dueDate: d.toISOString().split('T')[0]
        };
      });
      return {
        milestones,
        summary: result.summary || `Generated a ${weeks}-week roadmap.`,
        provider: info.provider,
        mode: 'live',
        disclaimer: 'This schedule is an initial planning suggestion. Final deadlines and milestones should be confirmed by your supervisor.'
      };
    } catch (err) {
      const fallback = localSuggestMilestones(payload);
      return {
        ...fallback,
        provider: 'Built-in Academic Assistant (Fallback)',
        mode: 'local',
        notice: `Live AI API unavailable (${err.message}). Returned offline planning suggestions.`
      };
    }
  }

  return {
    ...localSuggestMilestones(payload),
    provider: info.provider,
    mode: 'local'
  };
}

module.exports = {
  getProviderInfo,
  improveProposalText,
  suggestMilestones
};
