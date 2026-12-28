import { permanentRedirect } from 'next/navigation';

export default function AboutRedirectPage() {
  permanentRedirect('/tentang-kami');
}