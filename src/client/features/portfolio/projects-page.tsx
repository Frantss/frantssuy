import {
  borders,
  colors,
  conditions,
  dimensions,
  motion,
  spacing,
  typography,
} from "@/client/styles/theme.stylex";
import * as stylex from "@stylexjs/stylex";
import { For, Match, Switch } from "solid-js";
import { Dynamic } from "solid-js/web";
import { links_openInNewTab } from "@/client/lib/links";
import { Page, PageTitle } from "@/client/ui/page";
import {
  portfolio_other_projects,
  portfolio_projects,
  type Project,
  type ProjectIcon,
} from "./portfolio.data";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { analytics_capture } from "@/client/analytics/analytics";

const styles = stylex.create({
  root: {
    gap: spacing.space8,
  },
  bento: {
    margin: 0,
    display: "grid",
    listStyleType: "none",
    gridTemplateColumns: {
      default: "repeat(2, minmax(0,1fr))",
      [conditions.wide]: "repeat(4, minmax(0,1fr))",
    },
    gridAutoRows: { default: "auto", [conditions.wide]: dimensions.sizeProjectRow },
    gap: spacing.space2,
    padding: 0,
  },
  tile: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: spacing.space3,
    minWidth: 0,
    borderWidth: borders.borderRule,
    borderStyle: "solid",
    borderColor: {
      default: colors.line,
      [conditions.hover]: { default: null, ":hover": colors.accent },
      ":focus-within": colors.accent,
    },
    backgroundColor: colors.surface,
    padding: spacing.space4,
    transitionProperty: "border-color",
    transitionDuration: motion.durationColor,
    transitionTimingFunction: motion.easeColor,
  },
  hero: {
    gridColumn: "span 2",
    gridRow: "span 2",
    padding: spacing.space5,
  },
  tall: {
    gridRow: "span 2",
  },
  wide: {
    gridColumn: "span 2",
  },
  others: {
    gridColumn: { default: "span 2", [conditions.wide]: "span 4" },
    justifyContent: "start",
  },
  text: {
    display: "grid",
    gap: spacing.space0_5,
    minWidth: 0,
  },
  // Stretches the link over its tile, so the whole tile stays clickable.
  name: {
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    textDecoration: "none",
    outline: "none",
    color: {
      default: colors.fg,
      [conditions.hover]: { default: null, [stylex.when.ancestor(":hover")]: colors.link },
      ":focus-visible": colors.link,
    },
    transitionProperty: "color",
    transitionDuration: motion.durationColor,
    transitionTimingFunction: motion.easeColor,
    "::after": {
      content: "''",
      position: "absolute",
      inset: 0,
    },
  },
  heroName: {
    fontSize: typography.fontBase,
    fontWeight: typography.weightBold,
  },
  summary: {
    fontSize: typography.fontXs,
    lineHeight: typography.leadingXs,
    color: colors.muted,
  },
  description: {
    margin: 0,
    maxWidth: dimensions.sizeProse,
    color: colors.muted,
  },
  favicon: {
    display: "block",
    width: dimensions.sizeProjectIcon,
    height: dimensions.sizeProjectIcon,
    objectFit: "contain",
  },
  heroFavicon: {
    width: dimensions.sizeProjectIconLarge,
    height: dimensions.sizeProjectIconLarge,
  },
  glyph: {
    display: "flex",
    width: dimensions.sizeProjectIcon,
    height: dimensions.sizeProjectIcon,
    alignItems: "center",
    justifyContent: "center",
    color: colors.muted,
  },
  othersHeading: {
    margin: 0,
    fontSize: typography.fontXs,
    lineHeight: typography.leadingXs,
    fontWeight: typography.weightNormal,
    color: colors.faint,
  },
  othersList: {
    margin: 0,
    display: "flex",
    flexWrap: "wrap",
    listStyleType: "none",
    columnGap: spacing.space5,
    rowGap: spacing.space2,
    padding: 0,
  },
  otherItem: {
    display: "flex",
    alignItems: "center",
    gap: spacing.space1_5,
  },
  otherGlyph: {
    display: "flex",
    color: colors.faint,
  },
  otherLink: {
    display: "inline-flex",
    minHeight: { default: dimensions.sizeTouch, [conditions.wide]: 0 },
    alignItems: "center",
    fontSize: typography.fontXs,
    lineHeight: typography.leadingXs,
    textDecoration: "none",
    color: {
      default: colors.muted,
      [conditions.hover]: { default: null, ":hover": colors.link },
      ":focus-visible": colors.link,
    },
  },
});

function captureProjectClick(name: string, size: Project["size"] | "other") {
  analytics_capture("project_clicked", {
    locale: getLocale(),
    project_id: name,
    project_size: size,
  });
}

function ProjectIconView(props: { icon: ProjectIcon; large?: boolean }) {
  return (
    <Switch>
      <Match when={"favicon" in props.icon && props.icon.favicon}>
        {(src) => (
          <img
            src={src()}
            alt=""
            {...stylex.attrs(styles.favicon, props.large && styles.heroFavicon)}
          />
        )}
      </Match>
      <Match when={"glyph" in props.icon && props.icon.glyph}>
        {(glyph) => (
          <span aria-hidden="true" {...stylex.attrs(styles.glyph)}>
            <Dynamic component={glyph()} size="20" stroke="1.5" />
          </span>
        )}
      </Match>
    </Switch>
  );
}

function ProjectTile(props: { project: Project }) {
  const project = props.project;

  return (
    <li
      {...stylex.attrs(
        styles.tile,
        project.size === "hero" && styles.hero,
        project.size === "tall" && styles.tall,
        project.size === "wide" && styles.wide,
      )}
    >
      <ProjectIconView icon={project.icon} large={project.size === "hero"} />
      <span {...stylex.attrs(styles.text)}>
        <a
          href={project.href}
          {...links_openInNewTab}
          onClick={() => captureProjectClick(project.name, project.size)}
          {...stylex.attrs(styles.name, project.size === "hero" && styles.heroName)}
        >
          {project.name}
        </a>
        {project.size === "hero" ? (
          <p {...stylex.attrs(styles.description)}>{project.description}</p>
        ) : (
          <span {...stylex.attrs(styles.summary)}>{project.summary}</span>
        )}
      </span>
    </li>
  );
}

function OtherProjects() {
  return (
    <li {...stylex.attrs(styles.tile, styles.others)}>
      <h2 id="others-heading" {...stylex.attrs(styles.othersHeading)}>
        {m.project_others_heading()}
      </h2>
      <ul aria-labelledby="others-heading" {...stylex.attrs(styles.othersList)}>
        <For each={portfolio_other_projects()}>
          {(project) => (
            <li {...stylex.attrs(styles.otherItem)}>
              <span aria-hidden="true" {...stylex.attrs(styles.otherGlyph)}>
                <Dynamic component={project.icon.glyph} size="14" stroke="1.5" />
              </span>
              <a
                href={project.href}
                {...links_openInNewTab}
                onClick={() => captureProjectClick(project.name, "other")}
                {...stylex.attrs(styles.otherLink)}
              >
                {project.name}
              </a>
            </li>
          )}
        </For>
      </ul>
    </li>
  );
}

export function ProjectsPage() {
  return (
    <Page styles={styles.root}>
      <PageTitle>{m.page_projects()}</PageTitle>
      <ul {...stylex.attrs(styles.bento)}>
        <For each={portfolio_projects()}>{(project) => <ProjectTile project={project} />}</For>
        <OtherProjects />
      </ul>
    </Page>
  );
}
