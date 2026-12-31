import { PageTitle } from '@/components/site/page-title';
export const metadata = { title: 'Photo credits' };
const C = 'https://commons.wikimedia.org/wiki/File:';
const BY4 = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'];
const PHOTOS = [
  ['Tea garden, Sripur', 'Moheen Reeyad', `${C}Tea_garden_at_Sripur_(1).jpg`, BY4],
  ['Ratargul Swamp Forest', 'Sumon Mallick', `${C}Ratargul_Swamp_Forest,_Sylhet..jpg`, BY4],
  ['Boat in Ratargul', 'Abdulmominbd, retouched by Aristeas and Iifar', `${C}Ratargul_785_retouched.jpg`, BY4],
  ['Sundarbans sunset', 'joiseyshowaa', `${C}Sundarbans_a_few_months_after_cyclone_sidr.jpg`, ['CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/']],
  ['Saltwater crocodile, Sundarbans', 'Fabian Roudra Baroi', `${C}Saltwater_Crocodiles_of_Sundarbans_03.jpg`, BY4],
  ['Bandarban hills', 'Find my real name', `${C}Bandarban_2025_(4).jpg`, ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/']],
];
export default function Credits() {
  return <><PageTitle title="Photo credits">Photos are resized and may be cropped. All other photos are from Unsplash. The map of Bangladesh is drawn from Natural Earth data.</PageTitle><ul className="wrap max-w-3xl divide-y py-8">{PHOTOS.map(([t, by, href, [l, lh]]) => <li key={t} className="py-4"><a className="font-semibold text-primary hover:underline" href={href}>{t}</a><p className="text-muted-foreground">By {by}, <a className="underline" href={lh}>{l}</a></p></li>)}</ul></>;
}
