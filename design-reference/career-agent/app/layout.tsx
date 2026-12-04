import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
export const metadata: Metadata = {title:'Career agent — Your next opportunity',description:'Find the right opportunities, prepare your applications and stand out.'};
export default function Layout({children}:{children:ReactNode}) {return <html lang="en"><body>{children}</body></html>}
