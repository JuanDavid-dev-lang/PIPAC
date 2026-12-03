"use client";

import { useState } from "react";
import Link from "next/link";
import { apiPost, errorMessage } from "@/lib/api";
import { TIPOS_DELITO } from "@/lib/catalog";
import type { Denuncia, DenunciaCreate } from "@/lib/types";

const DESCRIPTION_MIN = 10;
const DESCRIPTION_MAX = 4000;

type FormValues = {
  tipo_delito: string;
  descripcion: string;
  ciudad: string;
  departamento: string;
  barrio: string;
  lat: string;
  lon: string;
  es_anonima: boolean;
  nombre_denunciante: string;
  contacto: string;
};

type Errors = Partial<Record<keyof FormValues, string>>;

export type ReportDefaults = { lat?: string; lon?: string; ciudad?: string };

function parseCoordinate(value: string): number | null {
  const trimmed = value.trim().replace(",", ".");
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function validate(values: FormValues): Errors {
  const errors: Errors = {};
  if (!values.tipo_delito) errors.tipo_delito = "Elige el tipo de hecho.";
  const description = values.descripcion.trim();
  if (description.length < DESCRIPTION_MIN) errors.descripcion = `Describe el hecho con al menos ${DESCRIPTION_MIN} caracteres.`;
  if (values.ciudad.trim().length < 2) errors.ciudad = "Indica el municipio o ciudad.";
  const lat = parseCoordinate(values.lat);
  const lon = parseCoordinate(values.lon);
  if (lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) errors.lat = "Latitud entre -90 y 90.";
  if (lon !== null && (Number.isNaN(lon) || lon < -180 || lon > 180)) errors.lon = "Longitud entre -180 y 180.";
  if ((lat === null) !== (lon === null)) errors[lat === null ? "lat" : "lon"] = "Completa ambas coordenadas o ninguna.";
  if (!values.es_anonima && !values.contacto.trim()) errors.contacto = "Agrega un correo o teléfono, o marca la denuncia como anónima.";
  return errors;
}

function toPayload(values: FormValues): DenunciaCreate {
  const optional = (value: string) => value.trim() || null;
  return {
    tipo_delito: values.tipo_delito,
    descripcion: values.descripcion.trim(),
    ciudad: values.ciudad.trim(),
    departamento: optional(values.departamento),
    barrio: optional(values.barrio),
    lat: parseCoordinate(values.lat),
    lon: parseCoordinate(values.lon),
    es_anonima: values.es_anonima,
    nombre_denunciante: values.es_anonima ? null : optional(values.nombre_denunciante),
    contacto: values.es_anonima ? null : optional(values.contacto),
  };
}

type FieldProps = {
  id: keyof FormValues;
  label: string;
  error?: string;
  hint?: string;
  isRequired?: boolean;
  className?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
};

function Field({ id, label, error, hint, isRequired, className, children }: FieldProps) {
  const messageId = error || hint ? `${id}-msg` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label} {isRequired ? <span className="text-risk-high" aria-hidden>*</span> : <span className="font-normal text-ink-faint">(opcional)</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": messageId })}
      {(error || hint) && (
        <p id={messageId} className={`mt-1.5 text-xs ${error ? "text-risk-high" : "text-ink-faint"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  const headingId = `paso-${number}`;
  return (
    <section
      role="group"
      aria-labelledby={headingId}
      className="grid gap-4 border-t border-rule pt-6 first:border-t-0 first:pt-0 md:grid-cols-[11rem_1fr] md:gap-8"
    >
      <h2 id={headingId} className="flex items-center gap-2.5 text-sm font-semibold tracking-normal text-ink md:items-start">
        <span aria-hidden className="tabular font-mono text-sm font-normal text-ink-faint">{String(number).padStart(2, "0")}</span>
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function ReportForm({ defaults }: { defaults: ReportDefaults }) {
  const [values, setValues] = useState<FormValues>({
    tipo_delito: "",
    descripcion: "",
    ciudad: defaults.ciudad ?? "",
    departamento: "",
    barrio: "",
    lat: defaults.lat ?? "",
    lon: defaults.lon ?? "",
    es_anonima: true,
    nombre_denunciante: "",
    contacto: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [created, setCreated] = useState<Denuncia | null>(null);
  const [geoMessage, setGeoMessage] = useState("");

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setGeoMessage("Tu navegador no permite obtener la ubicación.");
      return;
    }
    setGeoMessage("Obteniendo ubicación…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setValues((current) => ({ ...current, lat: position.coords.latitude.toFixed(5), lon: position.coords.longitude.toFixed(5) }));
        setGeoMessage("Ubicación agregada.");
      },
      () => setGeoMessage("No se pudo obtener la ubicación. Puedes escribir las coordenadas o dejarlas vacías."),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      setCreated(await apiPost<Denuncia, DenunciaCreate>("/api/v1/denuncias/", toPayload(values)));
    } catch (error) {
      setSubmitError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <div role="status" className="border border-ink bg-sheet flex flex-col items-start gap-4 p-6 md:p-8">
                <div>
          <h2 className="text-xl font-semibold text-ink">Reporte registrado</h2>
          <p className="mt-1 max-w-prose text-ink-soft">
            Quedó guardado en PIPAC y se suma al análisis de tu zona. Este reporte <strong className="text-ink">no es una denuncia penal</strong>:
            para que las autoridades actúen, radícala también en ¡A Denunciar! o llama al 122.
          </p>
        </div>
        <div className="border border-rule-strong px-5 py-3">
          <p className="label">Número de reporte PIPAC</p>
          <p className="tabular mt-1 font-mono text-2xl text-ink">#{created.id_denuncia}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="https://adenunciar.policia.gov.co" target="_blank" rel="noopener noreferrer" className="btn btn-ink">
            Radicar en ¡A Denunciar!
          </a>
          <Link href="/denuncias" className="btn btn-line">Ver reportes</Link>
        </div>
      </div>
    );
  }

  const descriptionLength = values.descripcion.trim().length;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8 border-t-2 border-ink pt-6">
      <Step number={1} title="Qué pasó">
        <div>
          <p id="tipo_delito-label" className="mb-2 text-sm font-medium text-ink">
            Tipo de hecho <span className="text-risk-high" aria-hidden>*</span>
          </p>
          <div role="radiogroup" aria-labelledby="tipo_delito-label" aria-describedby={errors.tipo_delito ? "tipo_delito-msg" : undefined} className="flex flex-wrap gap-2">
            {TIPOS_DELITO.map((tipo, index) => {
              const isChecked = values.tipo_delito === tipo;
              return (
                <label
                  key={tipo}
                  className={`inline-flex min-h-10 cursor-pointer items-center border px-3 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink ${
                    isChecked ? "border-ink bg-ink text-sheet" : "border-rule-strong text-ink-soft hover:border-ink hover:text-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name="tipo_delito"
                    id={index === 0 ? "tipo_delito" : undefined}
                    value={tipo}
                    checked={isChecked}
                    onChange={() => set("tipo_delito", tipo)}
                    className="sr-only"
                  />
                  {tipo}
                </label>
              );
            })}
          </div>
          {errors.tipo_delito && <p id="tipo_delito-msg" className="mt-1.5 text-xs text-risk-high">{errors.tipo_delito}</p>}
        </div>

        <Field id="descripcion" label="Descripción" error={errors.descripcion} hint={`${descriptionLength} / ${DESCRIPTION_MAX} caracteres. Incluye cuándo ocurrió y qué viste.`} isRequired>
          {(props) => (
            <textarea
              {...props}
              rows={5}
              maxLength={DESCRIPTION_MAX}
              value={values.descripcion}
              onChange={(event) => set("descripcion", event.target.value)}
              placeholder="Ej.: Hacia las 7:30 p. m., dos personas en moto robaron un celular en la parada de la carrera 27…"
              className="field resize-y"
            />
          )}
        </Field>
      </Step>

      <Step number={2} title="Dónde ocurrió">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="ciudad" label="Municipio" error={errors.ciudad} isRequired>
            {(props) => <input {...props} autoComplete="address-level2" value={values.ciudad} onChange={(e) => set("ciudad", e.target.value)} className="field" />}
          </Field>
          <Field id="departamento" label="Departamento">
            {(props) => <input {...props} autoComplete="address-level1" value={values.departamento} onChange={(e) => set("departamento", e.target.value)} className="field" />}
          </Field>
          <Field id="barrio" label="Barrio o sector" className="sm:col-span-2">
            {(props) => <input {...props} value={values.barrio} onChange={(e) => set("barrio", e.target.value)} className="field" />}
          </Field>
        </div>
        <div className="border border-rule p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-ink">Coordenadas <span className="font-normal text-ink-faint">(opcional)</span></p>
            <button type="button" onClick={handleLocate} className="btn btn-line min-h-9 px-3 text-sm">
              Usar mi ubicación
            </button>
          </div>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Field id="lat" label="Latitud" error={errors.lat}>
              {(props) => <input {...props} inputMode="decimal" value={values.lat} onChange={(e) => set("lat", e.target.value)} placeholder="7.11930" className="field tabular font-mono" />}
            </Field>
            <Field id="lon" label="Longitud" error={errors.lon}>
              {(props) => <input {...props} inputMode="decimal" value={values.lon} onChange={(e) => set("lon", e.target.value)} placeholder="-73.12270" className="field tabular font-mono" />}
            </Field>
          </div>
          {geoMessage && <p aria-live="polite" className="mt-2 text-xs text-ink-faint">{geoMessage}</p>}
        </div>
      </Step>

      <Step number={3} title="Tu identidad">
        <div className="flex items-start justify-between gap-4 border border-rule p-4">
          <div>
            <p id="anonima-label" className="text-sm font-medium text-ink">Reporte anónimo</p>
            <p className="mt-0.5 text-sm text-ink-soft">
              {values.es_anonima ? "No guardamos tu nombre ni tu contacto." : "Guardaremos tu nombre y contacto para hacer seguimiento."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={values.es_anonima}
            aria-labelledby="anonima-label"
            onClick={() => set("es_anonima", !values.es_anonima)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${values.es_anonima ? "bg-ink" : "bg-rule-strong"}`}
          >
            <span aria-hidden className={`absolute top-1 size-5 rounded-full bg-sheet shadow transition-transform ${values.es_anonima ? "translate-x-6" : "translate-x-1"}`} />
          </button>
        </div>
        {!values.es_anonima && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="nombre_denunciante" label="Nombre">
              {(props) => <input {...props} autoComplete="name" value={values.nombre_denunciante} onChange={(e) => set("nombre_denunciante", e.target.value)} className="field" />}
            </Field>
            <Field id="contacto" label="Correo o teléfono" error={errors.contacto} isRequired>
              {(props) => <input {...props} autoComplete="off" value={values.contacto} onChange={(e) => set("contacto", e.target.value)} className="field" />}
            </Field>
          </div>
        )}
      </Step>

      <div className="flex flex-col gap-3 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-relaxed text-ink-faint">
          Al enviar, el reporte se guarda en la base de datos de PIPAC para análisis. No sustituye una denuncia ante Policía o Fiscalía.
        </p>
        <button type="submit" disabled={isSubmitting} className="btn btn-brand shrink-0">
          {isSubmitting ? "Enviando…" : "Enviar reporte"}
        </button>
      </div>
      {submitError && (
        <p role="alert" className="bg-risk-high/10 px-3 py-2 text-sm text-risk-high">
          {submitError}
        </p>
      )}
    </form>
  );
}
