import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLocalizedData } from '@/hooks/useLocalizedData'
import type { Publication } from '@/types'
import { assetUrl } from './utils'
import { Section } from './Sections'

export function PublicationEntry({ publication: pub, preview = false }: { publication: Publication; preview?: boolean }) {
  const { t } = useTranslation()
  const { siteConfig } = useLocalizedData()
  const [expanded, setExpanded] = useState(false)
  const [allAuthors, setAllAuthors] = useState(false)
  const isOwner = (author: string) => siteConfig.name.authorVariants.includes(author.replace(/[*†‡]/g, '').trim())
  const manyAuthors = pub.authors.length > 8
  const visibleIndices = pub.authors.map((_, index) => index).filter(index =>
    allAuthors || !manyAuthors || index < 3 || isOwner(pub.authors[index]) || index === pub.authors.length - 1)
  const links: { key: keyof Publication['links']; label: string }[] = [
    { key: 'paper', label: t('about.paper') }, { key: 'arxiv', label: 'arXiv' },
    { key: 'code', label: t('about.code') }, { key: 'dataset', label: t('about.dataset') },
    { key: 'projectPage', label: t('about.project') }, { key: 'demo', label: t('about.demo') },
  ]
  const mainLink = pub.links.paper || pub.links.arxiv || pub.links.projectPage
  const venue = <>{pub.venue}{String(pub.venue).includes(String(pub.year)) ? '' : `, ${pub.year}`}</>
  return <article className="academic-paper">
    <div className="academic-paper-body">
      <div className="paper-heading">
        <h3>{mainLink ? <a href={assetUrl(mainLink)} target="_blank" rel="noreferrer">{pub.title}</a> : pub.title}</h3>
        {preview && <button type="button" aria-label={`Authors, abstract and links for ${pub.title}`}
          title="Authors, abstract and links" aria-controls={`details-${pub.id}`} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? '−' : '+'}
        </button>}
      </div>
      {preview && <p className="paper-overview">
        <span>{venue}</span>{pub.isCoFirst && <strong> · Co-first author</strong>}
        {pub.specialBadges?.map(badge => <strong key={badge}> · {badge}</strong>)}
        {pub.summary && <> · {pub.summary}</>}
      </p>}
      <div className="paper-details" id={`details-${pub.id}`} hidden={preview && !expanded}>
        <p className="academic-authors" id={`authors-${pub.id}`}>
          {visibleIndices.map((index, position) => <span key={index}>
            {position > 0 && (index > visibleIndices[position - 1] + 1 ? ', …, ' : ', ')}
            {isOwner(pub.authors[index]) ? <strong>{pub.authors[index]}</strong> : pub.authors[index]}
          </span>)}
          {manyAuthors && <> <button className="academic-inline-button" onClick={() => setAllAuthors(!allAuthors)}
            aria-expanded={allAuthors} aria-controls={`authors-${pub.id}`}>
            {allAuthors ? t('academic.fewerAuthors') : t('academic.allAuthors', { count: pub.authors.length })}
          </button></>}
          {pub.isCoFirst && <span className="academic-contribution">{t('about.equalContribution')}</span>}
        </p>
        <div className="academic-paper-meta">
          {!preview && <p className="academic-paper-venue">{venue}
            {pub.specialBadges?.map(badge => <strong key={badge}> · {badge}</strong>)}
          </p>}
          <div className="academic-paper-actions">
            {!preview && pub.abstract && <button type="button" aria-expanded={expanded} aria-controls={`abstract-${pub.id}`} onClick={() => setExpanded(!expanded)}>
              {t('about.abstract')} <span aria-hidden="true">{expanded ? '−' : '+'}</span>
            </button>}
            {links.map(({ key, label }) => pub.links[key] && <a key={key} href={assetUrl(pub.links[key]!)} target="_blank" rel="noreferrer">{label} <span aria-hidden="true">↗</span></a>)}
          </div>
        </div>
        {pub.abstract && <div className="academic-abstract" id={`abstract-${pub.id}`} hidden={!expanded}>
          <p>{pub.abstract}</p>
          {pub.keywords?.length ? <p className="academic-keywords">{pub.keywords.join(' · ')}</p> : null}
        </div>}
      </div>
    </div>
  </article>
}

export function SelectedPublications() {
  const { t } = useTranslation()
  const { publications, siteConfig } = useLocalizedData()
  const selected = siteConfig.selectedPublicationIds.flatMap(id => {
    const pub = publications.find(item => item.id === id)
    return pub ? [pub] : []
  })
  if (!siteConfig.features.publications || !selected.length) return null
  return <Section id="selected-publications" title={t('about.selectedPublications')} action={
    <Link to="/publications">{t('academic.viewAll')} →</Link>
  }>
    <div className="academic-papers">{selected.map(pub => <PublicationEntry key={pub.id} publication={pub} preview />)}</div>
  </Section>
}

export default function Publications() {
  const { t } = useTranslation()
  const { publications } = useLocalizedData()
  const papers = [...publications].sort((a, b) =>
    b.year - a.year || (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || a.title.localeCompare(b.title))
  const years = [...new Set(papers.map(pub => pub.year))]
  return <>
    <div className="academic-page-heading"><h2>{t('nav.publications')}</h2></div>
    {years.map(year => <Section key={year} id={`year-${year}`} title={String(year)}>
      <div className="academic-papers">{papers.filter(pub => pub.year === year).map(pub =>
        <PublicationEntry key={pub.id} publication={pub} />)}</div>
    </Section>)}
    {!papers.length && <p className="academic-empty">{t('academic.noPublications')}</p>}
  </>
}
