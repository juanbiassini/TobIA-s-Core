import React from "react";
import { Document, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { CvData } from "@/db/schema";

const styles = StyleSheet.create({
  page: {
    size: "A4",
    paddingTop: 26,
    paddingBottom: 24,
    paddingHorizontal: 30,
    fontFamily: "Helvetica",
    fontSize: 8.8,
    color: "#0F172A",
    lineHeight: 1.32,
  },
  header: {
    borderBottomWidth: 1.5,
    borderBottomColor: "#2563EB",
    paddingBottom: 8,
    marginBottom: 10,
  },
  name: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#0B1120",
    letterSpacing: -0.2,
  },
  headline: {
    fontSize: 10,
    color: "#2563EB",
    fontFamily: "Helvetica-Bold",
    marginTop: 2,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 5,
    fontSize: 7.8,
    color: "#475569",
    gap: 8,
  },
  link: {
    color: "#2563EB",
    textDecoration: "none",
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#0B1120",
    textTransform: "uppercase",
    letterSpacing: 0.7,
    borderBottomWidth: 0.75,
    borderBottomColor: "#CBD5E1",
    paddingBottom: 2,
    marginBottom: 4,
  },
  summary: {
    fontSize: 8.4,
    color: "#334155",
    lineHeight: 1.35,
  },
  skillsText: {
    fontSize: 8.2,
    color: "#1E293B",
    lineHeight: 1.38,
  },
  item: {
    marginBottom: 5,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  itemTitle: {
    fontSize: 8.8,
    fontFamily: "Helvetica-Bold",
    color: "#0F172A",
  },
  itemPeriod: {
    fontSize: 7.6,
    color: "#475569",
  },
  itemSub: {
    fontSize: 8,
    color: "#2563EB",
    marginBottom: 1.5,
  },
  bullet: {
    fontSize: 8,
    color: "#334155",
    paddingLeft: 8,
    marginBottom: 1,
    lineHeight: 1.28,
  },
  twoCol: {
    flexDirection: "row",
    gap: 14,
  },
  col: {
    flex: 1,
  },
  footer: {
    position: "absolute",
    bottom: 12,
    left: 30,
    right: 30,
    fontSize: 6.8,
    color: "#94A3B8",
    textAlign: "center",
  },
});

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
}

/**
 * Strictly single-page A4 ATS-friendly CV document.
 * Limits item counts cleanly so output always fits on exactly ONE page.
 */
export function AtsCvDocument({
  cv,
  projects,
  portfolioUrl,
  githubUrl,
  linkedinUrl,
}: AtsCvDocumentProps) {
  const topExperience = cv.experience.slice(0, 3);
  const topProjects = projects.slice(0, 4);
  const topEducation = cv.education.slice(0, 2);
  const topSkills = cv.skills.slice(0, 24);
  const topCerts = cv.certifications.slice(0, 4);

  return (
    <Document
      title={`CV - ${cv.fullName}`}
      author={cv.fullName}
      subject="Curriculum Vitae ATS — TobIA's Core"
    >
      <Page size="A4" style={styles.page} wrap={false}>
        <View style={styles.header}>
          <Text style={styles.name}>{cv.fullName}</Text>
          <Text style={styles.headline}>{cv.headline}</Text>
          <View style={styles.contactRow}>
            <Text>{cv.location}</Text>
            <Text>{cv.email}</Text>
            {cv.phone ? <Text>{cv.phone}</Text> : null}
            {githubUrl ? <Link src={githubUrl} style={styles.link}>GitHub</Link> : null}
            {linkedinUrl ? <Link src={linkedinUrl} style={styles.link}>LinkedIn</Link> : null}
            {portfolioUrl ? <Link src={portfolioUrl} style={styles.link}>Portafolio</Link> : null}
          </View>
        </View>

        {cv.summary ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Perfil Profesional</Text>
            <Text style={styles.summary}>{cv.summary.slice(0, 460)}</Text>
          </View>
        ) : null}

        {topSkills.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Stack Técnico y Competencias</Text>
            <Text style={styles.skillsText}>{topSkills.join("  •  ")}</Text>
          </View>
        ) : null}

        {topProjects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Proyectos Destacados de Ingeniería</Text>
            {topProjects.map((proj, idx) => (
              <View key={idx} style={styles.item}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{proj.title}</Text>
                  <Text style={styles.itemPeriod}>{proj.stack.slice(0, 5).join(", ")}</Text>
                </View>
                <Text style={styles.bullet}>• {proj.tagline.slice(0, 210)}</Text>
                {proj.demoUrl || proj.repoUrl ? (
                  <Text style={[styles.itemPeriod, { paddingLeft: 8 }]}>
                    {proj.demoUrl ? `Demo: ${proj.demoUrl}` : ""}
                    {proj.demoUrl && proj.repoUrl ? "  |  " : ""}
                    {proj.repoUrl ? `Repo: ${proj.repoUrl}` : ""}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {topExperience.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experiencia Laboral</Text>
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
                {exp.bullets.slice(0, 3).map((b, i) => (
                  <Text key={i} style={styles.bullet}>
                    • {b.slice(0, 190)}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Text style={styles.sectionTitle}>Formación Académica</Text>
            {topEducation.length > 0 ? (
              topEducation.map((edu) => (
                <View key={edu.id} style={styles.item}>
                  <Text style={styles.itemTitle}>{edu.degree}</Text>
                  <Text style={styles.itemPeriod}>
                    {edu.institution} · {edu.period}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.itemPeriod}>Full-Stack & Applied AI Engineering — TobIA&apos;s Core (2027)</Text>
            )}
          </View>
          <View style={styles.col}>
            <Text style={styles.sectionTitle}>Certificaciones & Idiomas</Text>
            {topCerts.map((cert, i) => (
              <Text key={i} style={styles.bullet}>
                • {cert}
              </Text>
            ))}
            {cv.languages.length > 0 ? (
              <Text style={[styles.itemPeriod, { marginTop: 4 }]}>
                Idiomas: {cv.languages.join(" · ")}
              </Text>
            ) : null}
          </View>
        </View>

        <Text style={styles.footer}>
          Generado en formato ATS de 1 página · TobIA&apos;s Core
        </Text>
      </Page>
    </Document>
  );
}
