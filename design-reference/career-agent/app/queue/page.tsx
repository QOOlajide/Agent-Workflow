import Link from 'next/link';
import {Header} from '../../components/header';
export default function Queue(){return <><Header onboarding/><main className="onboarding text-center"><div className="onboarding-wrap"><p className="eyebrow">Your opportunity queue</p><h1>You're ready for the next chapter.</h1><p className="muted mt-4">This is the main application placeholder. Discovery and search activation are not connected yet.</p><Link href="/onboarding" className="primary mt-6">Back to preferences</Link></div></main></>}
