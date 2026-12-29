import { MetaFunction } from '@remix-run/node'
import { json, LoaderFunctionArgs } from '@remix-run/node'
import { useLoaderData } from '@remix-run/react'
import { TevmPlayground } from '@/components/TevmPlayground'

export const meta: MetaFunction = () => {
    return [
        { title: 'Tevm Playground · Run smart contracts in the browser' },
        { tagName: 'link', rel: 'canonical', href: 'https://playground.tevm.app/' },
        { name: 'description', content: 'Edit TypeScript and Solidity, run Tevm examples and test smart contracts in a browser workspace powered by WebContainers.' },
        { property: 'og:site_name', content: 'Tevm Playground' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Tevm Playground · Run smart contracts in the browser' },
        { property: 'og:description', content: 'Edit TypeScript and Solidity, run Tevm examples and test smart contracts in a browser workspace powered by WebContainers.' },
        { property: 'og:url', content: 'https://playground.tevm.app/' },
        { property: 'og:image', content: 'https://playground.tevm.app/social.png' },
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Tevm Playground — A browser workspace for smart contracts' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Tevm Playground · Run smart contracts in the browser' },
        { name: 'twitter:description', content: 'Edit TypeScript and Solidity, run Tevm examples and test smart contracts in a browser workspace powered by WebContainers.' },
        { name: 'twitter:image', content: 'https://playground.tevm.app/social.png' },
        { name: 'twitter:image:alt', content: 'Tevm Playground — A browser workspace for smart contracts' },
    ]
}

export async function loader({ request }: LoaderFunctionArgs) {
    return json({})
}

export default function Index() {
    const data = useLoaderData<typeof loader>()
    console.log('loaded index', data)
    return <TevmPlayground />
}

