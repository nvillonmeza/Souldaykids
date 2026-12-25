"use client";

import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Controller } from "react-hook-form";
import api from "@/lib/api";
import { useState } from "react";

interface Props {
  studentId: string;
  onSuccess: () => void;
  initialData?: any;
}

export default function AdmissionFichaForm({ studentId, onSuccess, initialData }: Props) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, watch, control } = useForm({
    defaultValues: initialData || {
      prevAdmissionRequested: false,
      hasExternalSupport: false,
      isTakingPsychotropic: false,
    }
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await api.post(`/students/${studentId}/admission`, data);
      alert("✅ Ficha de admisión guardada correctamente.");
      onSuccess();
    } catch (error) {
      console.error(error);
      alert("❌ Error al guardar la ficha.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-t-4 border-t-primary shadow-xl">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Tabs defaultValue="aspirante" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="aspirante">1. Aspirante</TabsTrigger>
              <TabsTrigger value="padres">2. Padres</TabsTrigger>
              <TabsTrigger value="salud">3. Salud</TabsTrigger>
              <TabsTrigger value="compromiso">4. Compromiso</TabsTrigger>
            </TabsList>

            {/* SECCIÓN 1: ASPIRANTE */}
            <TabsContent value="aspirante" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Lugar de Nacimiento</Label>
                  <Input {...register("placeOfBirth")} placeholder="Ciudad, País" />
                </div>
                <div className="space-y-2">
                  <Label>Curso que Aspira</Label>
                  <Input {...register("courseApplied")} placeholder="Ej: Inicial 1" />
                </div>
              </div>
              <div className="flex items-center space-x-2 p-2 bg-slate-50 rounded">
                <Controller
                  name="prevAdmissionRequested"
                  control={control}
                  render={({ field }) => (
                    <Checkbox 
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Label>¿Ha solicitado cupo anteriormente?</Label>
              </div>
            </TabsContent>

            {/* SECCIÓN 2: PADRES */}
            <TabsContent value="padres" className="space-y-6">
              <div className="border-l-4 border-orange-500 pl-4 py-2">
                <h3 className="font-bold text-orange-600 mb-2">DATOS DEL PADRE</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs">Nombre Completo (Padre)</Label>
                    <Input {...register("fatherFullName")} placeholder="Nombres y Apellidos" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Email Personal</Label>
                    <Input type="email" {...register("fatherEmail")} placeholder="correo@ejemplo.com" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Identificación</Label>
                    <Input {...register("fatherIdentification")} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Fecha Nacimiento</Label>
                    <Input type="date" {...register("fatherBirthDate")} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Profesión/Actividad</Label>
                    <Input {...register("fatherProfession")} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Empresa</Label>
                    <Input {...register("fatherWorkPlace")} />
                  </div>
                </div>
              </div>

              <div className="border-l-4 border-green-500 pl-4 py-2">
                <h3 className="font-bold text-green-600 mb-2">DATOS DE LA MADRE</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs">Nombre Completo (Madre)</Label>
                    <Input {...register("motherFullName")} placeholder="Nombres y Apellidos" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Email Personal</Label>
                    <Input type="email" {...register("motherEmail")} placeholder="correo@ejemplo.com" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Identificación</Label>
                    <Input {...register("motherIdentification")} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Fecha Nacimiento</Label>
                    <Input type="date" {...register("motherBirthDate")} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Profesión/Actividad</Label>
                    <Input {...register("motherProfession")} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Empresa</Label>
                    <Input {...register("motherWorkPlace")} />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* SECCIÓN 3: SALUD */}
            <TabsContent value="salud" className="space-y-4">
              <div className="flex items-center space-x-2">
                <Controller
                  name="hasExternalSupport"
                  control={control}
                  render={({ field }) => (
                    <Checkbox 
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
                <Label>¿Recibe apoyo externo?</Label>
              </div>
              <div className="space-y-2">
                <Label>Tipos de Apoyo (Separados por coma)</Label>
                <Input {...register("supportTypes")} placeholder="Ej: Psicológico, Terapia de Lenguaje" />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm font-medium border p-3 rounded bg-red-50/50">
                <div className="flex items-center space-x-2">
                   <Controller
                    name="isTakingPsychotropic"
                    control={control}
                    render={({ field }) => (
                      <Checkbox 
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                  <Label className="text-red-700">¿Toma Psicótropos?</Label>
                </div>
                <div className="space-y-1">
                  <Label>Nombre y Dosis</Label>
                  <Input {...register("psychotropicDrug")} className="h-8" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Otros tratamientos</Label>
                <Textarea {...register("otherTreatments")} rows={3} />
              </div>
            </TabsContent>

            {/* SECCIÓN 4: COMPROMISO */}
            <TabsContent value="compromiso" className="space-y-4">
              <div className="bg-slate-100 p-4 rounded text-xs text-slate-600 border overflow-y-auto max-h-48">
                <p className="font-bold mb-2">EXTRACTO DEL ACTA DE COMPROMISO:</p>
                <p>Cláusula 4: La salida es a las 18:30pm. El retraso genera recargo del 10% ($31).</p>
                <p>Cláusula 6: Pago mensual ($310) dentro de los primeros 5 días. Recargo 15% pago tardío.</p>
                <p className="mt-2">Al guardar esta ficha, acepto los términos y condiciones de SoulDay Kids.</p>
              </div>
              <div className="space-y-2">
                <Label>Responsable Financiero</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" {...register("financialResponsible")}>
                  <option value="MOM">Madre</option>
                  <option value="DAD">Padre</option>
                  <option value="OTHER">Otro Representante</option>
                </select>
              </div>
            </TabsContent>
          </Tabs>

          <Button type="submit" className="w-full bg-primary hover:bg-primary/90 py-6 text-lg font-bold" disabled={loading}>
            {loading ? "Guardando Información..." : "GUARDAR FICHA Y ASIGNAR COMPROMISO"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
