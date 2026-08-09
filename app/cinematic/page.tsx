import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { getCollectionBySlug } from '@/lib/data/collections'
import { getCollectionImages, getImages } from '@/lib/data/images'
import { hasCollectionAccess } from '@/lib/auth/collection-access'
import { KenBurnsSlideshow } from '@/components/slideshow/ken-burns-slideshow'

interface Props {
  /** ?collection=<slug> scopes the slideshow to one collection's photos (see CollectionDetail's "Filmisk visning" button). No param plays the global top-rated reel, as before. */
  searchParams: Promise<{ collection?: string }>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { collection: slug } = await searchParams
  if (slug) {
    const collection = await getCollectionBySlug(slug, { includeProtected: true })
    if (collection && !collection.passwordProtected) return { title: `${collection.title} — Filmisk visning` }
  }
  return { title: 'Filmisk visning' }
}

export default async function CinematicPage({ searchParams }: Props) {
  const { collection: slug } = await searchParams

  if (slug) {
    const collection = await getCollectionBySlug(slug, { includeProtected: true })
    if (!collection) notFound()

    // Same access gate as the collection page itself (see CLAUDE.md's RLS
    // note) — never play a password-protected collection's photos here
    // without the visitor having unlocked it first.
    if (collection.passwordProtected && !(await hasCollectionAccess(collection.id))) {
      redirect(`/collections/${collection.slug}`)
    }

    const images = await getCollectionImages(collection, {
      sort: 'newest',
      includeAll: collection.passwordProtected,
    })
    return <KenBurnsSlideshow images={images} exitHref={`/collections/${collection.slug}`} />
  }

  const images = await getImages({ sort: 'top-rated', limit: 60 })
  return <KenBurnsSlideshow images={images} />
}
