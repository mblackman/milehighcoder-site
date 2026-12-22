import pluginRss, {
  dateToRfc3339,
  getNewestCollectionItemDate,
} from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import githubContent from "./_11ty/github-content.js";

const PROJECT_CATEGORY_FALLBACKS = {
  "octarine-engine": "engines-games",
  "hot-in-hollywood": "engines-games",
  "potato-face": "engines-games",
  "elysian-guardians": "engines-games",
  "monster-war": "engines-games",
  "tiddlywiki-timelord": "tooling",
  "tiddlywiki-media-importer": "tooling",
  "tiddlywiki-coffee-tracker": "tooling",
  "tiddlywiki-journal": "tooling",
  "vocalset-vowel-voicebanks": "tooling",
  "milehighcoder-dot-com": "experiments",
  "fractal-imager": "experiments",
  "swarley-club": "experiments",
};

function toUtcDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({
    "./public/": "/",
  });

  eleventyConfig.addPlugin(syntaxHighlight);
  eleventyConfig.addPlugin(pluginRss);
  eleventyConfig.addLiquidFilter("dateToRfc3339", dateToRfc3339);
  eleventyConfig.addLiquidFilter(
    "getNewestCollectionItemDate",
    getNewestCollectionItemDate
  );

  eleventyConfig.addWatchTarget("public/images/**/*.{svg,webp,png,jpeg,jpg}");

  eleventyConfig.addFilter("isoDate", (value) => {
    const d = toUtcDate(value);
    return d ? d.toISOString().slice(0, 10) : "";
  });

  eleventyConfig.addFilter("utcDate", (value, format = "medium") => {
    const d = toUtcDate(value);
    if (!d) return "";
    if (format === "monthYear") {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        month: "short",
        year: "numeric",
      }).format(d);
    }
    if (format === "long") {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(d);
    }
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
  });

  eleventyConfig.addFilter("projectCategory", (project) => {
    if (project?.data?.category) return project.data.category;
    const slug = project?.fileSlug || "";
    return PROJECT_CATEGORY_FALLBACKS[slug] || "experiments";
  });

  eleventyConfig.addFilter("byCategory", (projects, category) => {
    if (!Array.isArray(projects)) return [];
    return projects.filter((project) => {
      const cat =
        project?.data?.category ||
        PROJECT_CATEGORY_FALLBACKS[project?.fileSlug || ""] ||
        "experiments";
      return cat === category;
    });
  });

  eleventyConfig.addCollection("posts", function (collectionApi) {
    return collectionApi
      .getFilteredByGlob("src/posts/*.md")
      .filter(
        (post) =>
          !post.data.draft &&
          !post.data.hidden &&
          post.data.published !== false
      );
  });

  eleventyConfig.addCollection("projects", function (collectionApi) {
    return collectionApi
      .getFilteredByGlob("src/projects/*.md")
      .filter(
        (project) =>
          !project.data.hidden &&
          !project.data.draft &&
          project.data.published !== false
      );
  });

  eleventyConfig.addCollection("featuredProjects", function (collectionApi) {
    return collectionApi
      .getFilteredByGlob("src/projects/*.md")
      .filter(
        (project) =>
          project.data.featured === true &&
          !project.data.hidden &&
          !project.data.draft &&
          project.data.published !== false
      )
      .sort(
        (a, b) =>
          (a.data.featuredOrder ?? 999) - (b.data.featuredOrder ?? 999)
      );
  });

  eleventyConfig.addLiquidFilter(
    "similarPosts",
    function (collection, path, tags) {
      if (!collection) return [];
      let similarPosts = collection
        .filter((post) => {
          return (
            getSimilarTags(post.data.tags, tags) >= 1 &&
            post.data.page.inputPath !== path
          );
        })
        .sort((a, b) => {
          return (
            getSimilarTags(b.data.tags, tags) -
            getSimilarTags(a.data.tags, tags)
          );
        });
      if (similarPosts.length < 4) {
        similarPosts = similarPosts
          .concat(collection.slice(0, 3))
          .filter((post) => post.data.page.inputPath !== path);
      }
      return getUniquePosts(similarPosts);
    }
  );

  eleventyConfig.addShortcode(
    "responsiveImg",
    function (src, alt = "", className = "", loading = "lazy") {
      if (!src) return "";
      const escapedAlt = String(alt).replace(/"/g, "&quot;");
      const classAttr = className ? ` class="${className}"` : "";
      const loadingAttr = loading ? ` loading="${loading}"` : "";
      const isOptimizable = /^\/images\/(projects|posts)\/.+\.(png|jpe?g)$/i.test(src);
      if (!isOptimizable) {
        return `<img src="${src}" alt="${escapedAlt}"${loadingAttr} decoding="async"${classAttr} />`;
      }
      const base = src.replace(/\.(png|jpe?g)$/i, "");
      return `<picture><source srcset="${base}.avif" type="image/avif" /><source srcset="${base}.webp" type="image/webp" /><img src="${src}" alt="${escapedAlt}"${loadingAttr} decoding="async"${classAttr} /></picture>`;
    }
  );

  eleventyConfig.addPlugin(githubContent);

  return {
    templateFormats: ["md", "njk", "html", "liquid"],
    markdownTemplateEngine: "liquid",
    htmlTemplateEngine: "liquid",
    dir: {
      input: "src",
    },
    pathPrefix: "/",
  };
}

const getSimilarTags = function (categoriesA, categoriesB) {
  if (!categoriesA) return 0;
  return categoriesA.filter(Set.prototype.has, new Set(categoriesB)).length;
};

const getUniquePosts = function (posts) {
  const field = "url";
  const uniqueValues = new Set();
  return posts.filter((item) => {
    if (!uniqueValues.has(item[field])) {
      uniqueValues.add(item[field]);
      return true;
    }
    return false;
  });
};
