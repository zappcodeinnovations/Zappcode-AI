import { useEffect } from 'react';

/** Sets the tab title and meta description while a page is open, then puts the old ones back. */
export default function useSeo(pageTitle: string, description: string) {
    useEffect(() => {
        const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        const previousTitle = document.title;
        const previousDescription = meta?.content ?? '';
        document.title = pageTitle;
        if (meta) meta.content = description;
        return () => {
            document.title = previousTitle;
            if (meta) meta.content = previousDescription;
        };
    }, [pageTitle, description]);
}
