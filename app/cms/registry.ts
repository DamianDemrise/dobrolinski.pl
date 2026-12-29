/**
 * Rejestr bloków: typ bloku → istniejący komponent sekcji.
 * Obszar (region) każdego typu: cms/regions.ts. Komponent dostaje props bloku jako `data`.
 */
import type { Component } from 'vue'
import { blockRegions } from '~~/cms/regions'
import type { BlockType } from '~~/cms/types'
import BackLink from '~/components/BackLink.vue'
import CountryList from '~/components/CountryList.vue'
import EbookContents from '~/components/EbookContents.vue'
import EbookForm from '~/components/EbookForm.vue'
import EbookHero from '~/components/EbookHero.vue'
import FilmHero from '~/components/FilmHero.vue'
import FilmPlayer from '~/components/FilmPlayer.vue'
import FilmScene from '~/components/FilmScene.vue'
import HomeIntro from '~/components/HomeIntro.vue'
import PostHeader from '~/components/PostHeader.vue'
import PostImage from '~/components/PostImage.vue'
import PostList from '~/components/PostList.vue'
import PostText from '~/components/PostText.vue'
import PrivacyDocument from '~/components/PrivacyDocument.vue'
import SiteFooter from '~/components/SiteFooter.vue'

export const blockRegistry: Record<BlockType, Component> = {
  'film-hero': FilmHero,
  'film-scene': FilmScene,
  'country-list': CountryList,
  'home-intro': HomeIntro,
  'post-list': PostList,
  'film-player': FilmPlayer,
  'post-header': PostHeader,
  'post-text': PostText,
  'post-image': PostImage,
  'site-footer': SiteFooter,
  'back-link': BackLink,
  'privacy-document': PrivacyDocument,
  'ebook-hero': EbookHero,
  'ebook-contents': EbookContents,
  'ebook-form': EbookForm,
}

export const isBlockType = (type: string): type is BlockType => Object.hasOwn(blockRegistry, type)

export const regionOf = (type: string): string | undefined => (isBlockType(type) ? blockRegions[type] : undefined)
