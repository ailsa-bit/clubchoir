import { showcaseAudience } from '@/lib/fall-showcase-campaign';

export const HUDSON_NEW_YEAR_TITLE = 'Hudson — Happy New Year & Legion renewal';
export const hudsonNewYearAudience = (
  registrations: Parameters<typeof showcaseAudience>[0],
  contacts: Parameters<typeof showcaseAudience>[1],
) => showcaseAudience(registrations, contacts, 'Hudson');

export function renderHudsonNewYearCampaign() {
  const button = (url: string, label: string) => `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0"><tr><td bgcolor="#db2777" style="border-radius:8px;padding:14px 22px"><a href="${url}" style="color:#ffffff;font-weight:bold;text-decoration:none">${label}</a></td></tr></table><p style="font-size:13px;overflow-wrap:anywhere"><a href="${url}">${url}</a></p>`;
  return {
    subject: 'Hudson, we’re back at the Legion! / Hudson, on se retrouve à la Légion !',
    html: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#ffffff;font-family:Arial,sans-serif;color:#24324a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center"><table role="presentation" width="600" style="width:100%;max-width:600px" cellspacing="0" cellpadding="0"><tr><td style="padding:32px 24px;line-height:1.7;border-top:6px solid #db2777"><h1 style="font-size:28px;color:#db2777">Club Choir · Hudson</h1>
<section lang="en"><h2 style="font-size:23px">A new year, and more singing together!</h2>
<p>Hello lovely Hudson singers,</p>
<p>Happy New Year! I hope 2027 brings you plenty of laughter, good company and songs you just can’t help singing.</p>
<p>I’m happy to report that we have renewed our contract with the Hudson Legion — we’re coming back!</p>
<p>Choir starts again on <strong>Tuesday, February 16, 2027</strong>, for <strong>14 weeks</strong>. I can’t wait to start back in Hudson, hear your voices together again and fill that room with music and laughter.</p>
<p>If you haven’t registered for Winter/Spring 2027 yet, here’s your link. I would love to have you back with us!</p>
${button('https://clubchoir.ca/register', 'Register for Winter/Spring 2027')}
<p>The song list is now live in our member portal! Sign in to take a look at what we’ll be singing together.</p>
${button('https://clubchoir.ca/resources/winter-spring-2027', 'See the song list in the member portal')}
<p>If you have any questions or need to reach me directly, email me at <a href="mailto:ailsa@clubchoir.ca">ailsa@clubchoir.ca</a>. I’m always happy to hear from you!</p>
<p>Here’s to another wonderful session together. Wishing you and your loved ones a very happy New Year!</p>
<p>Tra-la-la,<br>Ailsa</p></section>
<hr style="border:0;border-top:1px solid #dbe1e8;margin:32px 0">
<section lang="fr"><h2 style="font-size:23px">Une nouvelle année, et encore plus de chansons ensemble !</h2>
<p>Bonjour, chers choristes de Hudson,</p>
<p>Bonne année ! Je vous souhaite une année 2027 remplie de rires, de belles rencontres et de chansons qu’on ne peut pas s’empêcher de chanter.</p>
<p>Je suis heureuse de vous annoncer que nous avons renouvelé notre contrat avec la Légion de Hudson — nous y retournons !</p>
<p>La chorale reprend le <strong>mardi 16 février 2027</strong>, pour <strong>14 semaines</strong>. J’ai tellement hâte de vous retrouver à Hudson, d’entendre vos voix réunies et de remplir cette salle de musique et de rires.</p>
<p>Si vous ne vous êtes pas encore inscrits pour l’hiver/printemps 2027, voici votre lien. J’aimerais beaucoup vous retrouver parmi nous !</p>
${button('https://clubchoir.ca/fr/register', 'S’inscrire pour l’hiver/printemps 2027')}
<p>La liste des chansons est maintenant en ligne dans notre portail des membres ! Connectez-vous pour découvrir ce que nous chanterons ensemble.</p>
${button('https://clubchoir.ca/fr/resources/winter-spring-2027', 'Voir la liste des chansons dans le portail des membres')}
<p>Si vous avez des questions ou souhaitez me joindre directement, écrivez-moi à <a href="mailto:ailsa@clubchoir.ca">ailsa@clubchoir.ca</a>. Ça me fait toujours plaisir d’avoir de vos nouvelles !</p>
<p>À une autre magnifique session ensemble ! Je vous souhaite, à vous et à vos proches, une très belle et heureuse année !</p>
<p>Tra-la-la,<br>Ailsa</p></section>
</td></tr></table></td></tr></table></body></html>`,
  };
}