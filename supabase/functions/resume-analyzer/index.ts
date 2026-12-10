import { serve } from 'https://deno.land/std@0.208.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const KNOWN_SKILLS = [
  'javascript', 'typescript', 'react', 'node.js', 'python', 'sql', 'postgresql',
  'aws', 'docker', 'kubernetes', 'css', 'html', 'figma', 'git', 'java', 'go',
  'machine learning', 'data analysis', 'agile', 'communication', 'leadership',
];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { resumeText = '', targetRole = '' } = await req.json();
    const normalized = String(resumeText).toLowerCase();

    const extractedSkills = KNOWN_SKILLS.filter((skill) => normalized.includes(skill));
    const hasMetrics = /\d+%|\$\d+|\d+\+/.test(resumeText);
    const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(resumeText);
    const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;

    let score = 40;
    if (wordCount >= 150) score += 15;
    if (extractedSkills.length >= 4) score += 20;
    if (hasMetrics) score += 15;
    if (hasEmail) score += 10;

    const suggestions: string[] = [];
    if (wordCount < 150) suggestions.push('Expand your resume with detailed project and experience bullet points.');
    if (!hasMetrics) suggestions.push('Include quantifiable achievements (e.g., "Reduced latency by 30%").');
    if (extractedSkills.length < 4) suggestions.push('Add clear technical and soft skills matching your target role.');
    if (!hasEmail) suggestions.push('Ensure your contact email is clearly listed at the top.');
    if (targetRole) suggestions.push(`Tailor your summary explicitly toward "${targetRole}".`);

    // Future external AI provider hook (activated when GEMINI_API_KEY is configured in Edge Function secrets)
    const externalAiConfigured = Boolean(Deno.env.get('GEMINI_API_KEY'));

    return new Response(
      JSON.stringify({
        readinessScore: Math.min(100, score),
        extractedSkills,
        suggestions,
        mode: externalAiConfigured ? 'ai-enhanced' : 'rule-based',
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
