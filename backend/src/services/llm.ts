import OpenAI from 'openai';
import dotenv from 'dotenv';
import { getPage, writePage, listDomains } from './fs';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-d74784b592370200-j1y3py-9e96f048',
  baseURL: process.env.OPENAI_BASE_URL || 'http://127.0.0.1:20128/v1'
});

export async function processIngestion(rawText: string) {
  try {
    const existingDomains = await listDomains();
    const routerPrompt = `
      Analyze the following raw text and determine its core domain.
      Here are the currently existing domains: [ ${existingDomains.join(', ')} ].
      You may pick one of these existing domains. If NONE of them fit perfectly, invent a NEW broad domain name (lowercase, hyphen-separated, max 2 words).
      Also extract a short 1-3 word slug for the core concept (lowercase, hyphen-separated, eg: "ai-trends").
      
      Output strictly in JSON format: {"domain": "...", "slug": "..."}
      
      Raw Text: ${rawText}
    `;

    const routerResponse = await openai.chat.completions.create({
      model: "cx/gpt-5.4-mini", // You can change this if your local endpoint requires a specific model name
      messages: [{ role: "user", content: routerPrompt }],
      response_format: { type: "json_object" }
    });

    const routerText = routerResponse.choices[0].message.content || "{}";

    let domain, slug;
    try {
      const parsed = JSON.parse(routerText);
      domain = parsed.domain;
      slug = parsed.slug;
    } catch (e) {
      const jsonMatch = routerText.match(/\{.*\}/s);
      if (!jsonMatch) throw new Error("Failed to parse routing JSON from LLM: " + routerText);
      const parsed = JSON.parse(jsonMatch[0]);
      domain = parsed.domain;
      slug = parsed.slug;
    }

    // Sanitize domain name to ensure it's a valid folder name
    const finalDomain = domain.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'general';

    // 2. Read existing wiki page
    const existingContent = await getPage(finalDomain, slug);

    // 3. The 3-Layer Loop: LLM updates the page
    const updatePrompt = `
      You are an AI maintaining a Wiki based on the Karpathy Concept Pattern.
      Your task is to merge the NEW INFORMATION into the EXISTING WIKI PAGE.
      - If the wiki page is empty, create a comprehensive page in Markdown.
      - If it exists, update it smoothly, integrating the new facts and resolving contradictions.
      - ALWAYS output raw Markdown. Do not wrap the entire response in triple backticks (\`\`\`markdown).
      - Include a "# Title" at the top based on the concept.
      - Link to other potential concepts using standard markdown links relative to the domain (e.g. [Other Concept](other-concept)).
      
      NEW INFORMATION:
      ${rawText}
      
      EXISTING WIKI PAGE:
      ${existingContent || "(No existing page, please create a new comprehensive one based on the new information.)"}
    `;

    const updateResponse = await openai.chat.completions.create({
      model: "cx/gpt-5.4-mini",
      messages: [{ role: "user", content: updatePrompt }],
    });

    let newContent = updateResponse.choices[0].message.content || "";

    // Clean up potential markdown code block wrappers
    if (newContent.startsWith('\`\`\`markdown')) {
      newContent = newContent.replace(/^\`\`\`markdown\n?/, '').replace(/\n?\`\`\`$/, '');
    } else if (newContent.startsWith('\`\`\`')) {
      newContent = newContent.replace(/^\`\`\`\n?/, '').replace(/\n?\`\`\`$/, '');
    }

    // 4. Write back to file system
    await writePage(finalDomain, slug, newContent);

    return { success: true, domain: finalDomain, slug };
  } catch (error) {
    console.error("LLM Processing Error:", error);
    throw error;
  }
}
