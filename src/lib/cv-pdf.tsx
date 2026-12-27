import React from "react";
import { Document, Image, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { CvData } from "@/db/schema";

type DensityMode = "spacious" | "balanced" | "compact";

function getDensityTokens(mode: DensityMode) {
  if (mode === "spacious") {
    return {
      padV: 36,
      padH: 38,
      baseFont: 9.4,
      lineHeight: 1.42,
      headerPb: 14,
      headerMb: 16,
      sectionMb: 14,
      sectionTitleMb: 6,
      itemMb: 8,
      bulletLh: 1.38,
      avatarSize: 62,
      nameSize: 21,
      headlineSize: 11,
      skillPadV: 3,
      skillPadH: 7,
    };
  }
  if (mode === "balanced") {
    return {
      padV: 30,
      padH: 34,
      baseFont: 8.9,
      lineHeight: 1.38,
      headerPb: 11,
      headerMb: 13,
      sectionMb: 11,
      sectionTitleMb: 5,
      itemMb: 6.5,
      bulletLh: 1.34,
      avatarSize: 58,
      nameSize: 19.5,
      headlineSize: 10.2,
      skillPadV: 2.5,
      skillPadH: 6,
    };
  }
  return {
    padV: 26,
    padH: 30,
    baseFont: 8.4,
    lineHeight: 1.32,
    headerPb: 9,
    headerMb: 10,
    sectionMb: 8.5,
    sectionTitleMb: 4,
    itemMb: 5,
    bulletLh: 1.28,
    avatarSize: 52,
    nameSize: 18,
    headlineSize: 9.6,
    skillPadV: 2,
    skillPadH: 5.5,
  };
}

function makeStyles(mode: DensityMode) {
  const t = getDensityTokens(mode);
  return StyleSheet.create({
    page: {
      paddingTop: t.padV,
      paddingBottom: t.padV - 4,
      paddingHorizontal: t.padH,
      fontFamily: "Helvetica",
      fontSize: t.baseFont,
      color: "#0F172A",
      lineHeight: t.lineHeight,
      backgroundColor: "#FFFFFF",
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottomWidth: 1.75,
      borderBottomColor: "#2563EB",
      paddingBottom: t.headerPb,
      marginBottom: t.headerMb,
      gap: 14,
    },
    headerInfo: {
      flex: 1,
    },
    avatarWrap: {
      width: t.avatarSize,
      height: t.avatarSize,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: "#DBEAFE",
      overflow: "hidden",
      backgroundColor: "#F1F5F9",
    },
    avatar: {
      width: t.avatarSize,
      height: t.avatarSize,
      objectFit: "cover",
    },
    name: {
      fontSize: t.nameSize,
      fontFamily: "Helvetica-Bold",
      color: "#0B1120",
      letterSpacing: -0.25,
    },
    headline: {
      fontSize: t.headlineSize,
      color: "#2563EB",
      fontFamily: "Helvetica-Bold",
      marginTop: 2.5,
    },
    contactRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginTop: 6,
      fontSize: Math.max(7.6, t.baseFont - 0.9),
      color: "#475569",
      gap: 10,
    },
    contactItem: {
      marginRight: 4,
    },
    link: {
      color: "#2563EB",
      textDecoration: "none",
      fontFamily: "Helvetica-Bold",
    },
    section: {
      marginBottom: t.sectionMb,
    },
    sectionTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      borderBottomWidth: 0.9,
      borderBottomColor: "#CBD5E1",
      paddingBottom: 3,
      marginBottom: t.sectionTitleMb,
    },
    sectionDot: {
      width: 4,
      height: 10,
      borderRadius: 1.5,
      backgroundColor: "#2563EB",
      marginRight: 6,
    },
    sectionTitle: {
      fontSize: Math.max(8.4, t.baseFont - 0.2),
      fontFamily: "Helvetica-Bold",
      color: "#0B1120",
      textTransform: "uppercase",
      letterSpacing: 0.85,
    },
    summary: {
      fontSize: t.baseFont - 0.2,
      color: "#334155",
      lineHeight: t.lineHeight + 0.04,
    },
    skillsWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 4.5,
      marginTop: 1,
    },
    skillPill: {
      backgroundColor: "#EFF6FF",
      borderWidth: 0.6,
      borderColor: "#BFDBFE",
      borderRadius: 4,
      paddingVertical: t.skillPadV,
      paddingHorizontal: t.skillPadH,
      fontSize: Math.max(7.2, t.baseFont - 1.1),
      color: "#1E3A8A",
      fontFamily: "Helvetica-Bold",
    },
    item: {
      marginBottom: t.itemMb,
      paddingLeft: 7,
      borderLeftWidth: 1.5,
      borderLeftColor: "#E2E8F0",
    },
    itemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "baseline",
      gap: 8,
    },
    itemTitle: {
      fontSize: t.baseFont + 0.1,
      fontFamily: "Helvetica-Bold",
      color: "#0F172A",
      flexShrink: 1,
    },
    itemPeriod: {
      fontSize: Math.max(7.4, t.baseFont - 1.0),
      color: "#64748B",
      flexShrink: 0,
    },
    itemSub: {
      fontSize: Math.max(7.8, t.baseFont - 0.7),
      color: "#2563EB",
      fontFamily: "Helvetica-Bold",
      marginTop: 1,
      marginBottom: 2,
    },
    bullet: {
      fontSize: Math.max(7.6, t.baseFont - 0.7),
      color: "#334155",
      marginBottom: 1.5,
      lineHeight: t.bulletLh,
    },
    itemLinks: {
      fontSize: Math.max(7.2, t.baseFont - 1.3),
      color: "#475569",
      marginTop: 1.5,
    },
    twoCol: {
      flexDirection: "row",
      gap: 18,
      marginTop: 2,
    },
    col: {
      flex: 1,
    },
    eduItem: {
      marginBottom: 5,
    },
    langText: {
      fontSize: Math.max(7.6, t.baseFont - 0.8),
      color: "#334155",
      marginTop: 5,
    },
    footer: {
      position: "absolute",
      bottom: 14,
      left: t.padH,
      right: t.padH,
      borderTopWidth: 0.6,
      borderTopColor: "#E2E8F0",
      paddingTop: 4,
      flexDirection: "row",
      justifyContent: "space-between",
      fontSize: 6.8,
      color: "#94A3B8",
    },
  });
}

export interface AtsPdfProject {
  title: string;
  tagline: string;
  stack: string[];
  repoUrl?: string | null;
  demoUrl?: string | null;
}

export interface AtsCvDocumentProps {
  cv: CvData;
  projects: AtsPdfProject[];
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  avatarDataUri?: string | null;
  showPhoto?: boolean;
}

function chooseDensity(cv: CvData, projectCount: number): DensityMode {
  const expCount = Math.min(3, cv.experience.length);
  const bulletCount = cv.experience
    .slice(0, 3)
    .reduce((acc, e) => acc + Math.min(3, e.bullets.filter(Boolean).length), 0);
  const score = expCount * 2 + projectCount * 1.8 + bulletCount * 0.7 + (cv.certifications.length > 2 ? 1 : 0);
  if (score <= 6) return "spacious";
  if (score <= 11.5) return "balanced";
  return "compact";
}

/**
 * Airy, executive, strictly single-page A4 ATS-friendly CV document.
 * Automatically adjusts typography & vertical rhythm based on content density
 * so every resume remains balanced and fits on EXACTLY 1 A4 page.
 */
export function AtsCvDocument({
  cv,
  projects,
  portfolioUrl,
  githubUrl,
  linkedinUrl,
  avatarDataUri,
  showPhoto = true,
}: AtsCvDocumentProps) {
  const topExperience = cv.experience.slice(0, 3);
  const topProjects = projects.slice(0, 4);
  const topEducation = cv.education.slice(0, 2);
  const topSkills = cv.skills.slice(0, 20);
  const topCerts = cv.certifications.slice(0, 4);
  const density = chooseDensity(cv, topProjects.length);
  const styles = makeStyles(density);
  const shouldRenderPhoto = showPhoto && Boolean(avatarDataUri);

  return (
    <Document
      title={`CV - ${cv.fullName}`}
      author={cv.fullName}
      subject="Curriculum Vitae ATS (1 Página) — TobIA's Core"
    >
      <Page size="A4" style={styles.page} wrap={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{cv.fullName}</Text>
            <Text style={styles.headline}>{cv.headline}</Text>
            <View style={styles.contactRow}>
              {cv.location ? <Text style={styles.contactItem}>{cv.location}</Text> : null}
              {cv.email ? <Text style={styles.contactItem}>{cv.email}</Text> : null}
              {cv.phone ? <Text style={styles.contactItem}>{cv.phone}</Text> : null}
              {githubUrl ? (
                <Link src={githubUrl} style={styles.link}>
                  GitHub
                </Link>
              ) : null}
              {linkedinUrl ? (
                <Link src={linkedinUrl} style={styles.link}>
                  LinkedIn
                </Link>
              ) : null}
              {portfolioUrl ? (
                <Link src={portfolioUrl} style={styles.link}>
                  Portafolio Web
                </Link>
              ) : null}
            </View>
          </View>

          {shouldRenderPhoto && avatarDataUri ? (
            <View style={styles.avatarWrap}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={avatarDataUri} style={styles.avatar} />
            </View>
          ) : null}
        </View>

        {/* Summary */}
        {cv.summary ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionTitle}>Perfil Profesional</Text>
            </View>
            <Text style={styles.summary}>{cv.summary.slice(0, 440)}</Text>
          </View>
        ) : null}

        {/* Skills */}
        {topSkills.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionTitle}>Stack Técnico y Competencias</Text>
            </View>
            <View style={styles.skillsWrap}>
              {topSkills.map((skill, idx) => (
                <Text key={idx} style={styles.skillPill}>
                  {skill}
                </Text>
              ))}
            </View>
          </View>
        ) : null}

        {/* Experience */}
        {topExperience.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionTitle}>Experiencia Laboral</Text>
            </View>
            {topExperience.map((exp) => (
              <View key={exp.id} style={styles.item}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{exp.role}</Text>
                  <Text style={styles.itemPeriod}>{exp.period}</Text>
                </View>
                <Text style={styles.itemSub}>
                  {exp.company}
                  {exp.location ? ` · ${exp.location}` : ""}
                </Text>
                {exp.bullets
                  .filter(Boolean)
                  .slice(0, density === "compact" ? 2 : 3)
                  .map((b, i) => (
                    <Text key={i} style={styles.bullet}>
                      • {b.slice(0, 185)}
                    </Text>
                  ))}
              </View>
            ))}
          </View>
        ) : null}

        {/* Projects */}
        {topProjects.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionTitle}>Proyectos Destacados de Ingeniería</Text>
            </View>
            {topProjects.map((proj, idx) => (
              <View key={idx} style={styles.item}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{proj.title}</Text>
                  <Text style={styles.itemPeriod}>{proj.stack.slice(0, 4).join(" · ")}</Text>
                </View>
                <Text style={styles.bullet}>• {proj.tagline.slice(0, 195)}</Text>
                {proj.demoUrl || proj.repoUrl ? (
                  <Text style={styles.itemLinks}>
                    {proj.demoUrl ? `Demo: ${proj.demoUrl}` : ""}
                    {proj.demoUrl && proj.repoUrl ? "   |   " : ""}
                    {proj.repoUrl ? `Repo: ${proj.repoUrl}` : ""}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Education & Certifications */}
        <View style={styles.twoCol}>
          <View style={styles.col}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionTitle}>Formación Académica</Text>
            </View>
            {topEducation.length > 0 ? (
              topEducation.map((edu) => (
                <View key={edu.id} style={styles.eduItem}>
                  <Text style={styles.itemTitle}>{edu.degree}</Text>
                  <Text style={styles.itemPeriod}>
                    {edu.institution} · {edu.period}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.itemPeriod}>
                Full-Stack &amp; Applied AI Engineering — TobIA&apos;s Core (2027)
              </Text>
            )}
          </View>

          <View style={styles.col}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionTitle}>Certificaciones &amp; Idiomas</Text>
            </View>
            {topCerts.map((cert, i) => (
              <Text key={i} style={styles.bullet}>
                • {cert}
              </Text>
            ))}
            {cv.languages.length > 0 ? (
              <Text style={styles.langText}>
                Idiomas: {cv.languages.join(" · ")}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text>Curriculum Vitae optimizado para ATS · 1 Página A4</Text>
          <Text>TobIA&apos;s Core</Text>
        </View>
      </Page>
    </Document>
  );
}
