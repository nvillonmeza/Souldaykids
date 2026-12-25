"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";

export default function PrintAdmissionPage() {
    const { id } = useParams();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStudent = async () => {
            try {
                const res = await api.get(`/students/${id}`); 
                setData(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchStudent();
    }, [id]);

    if (loading) return <div className="p-10 text-center">Cargando documento oficial...</div>;
    if (!data) return <div className="p-10 text-center text-red-500">No se encontró la información del estudiante.</div>;

    const father = data.studentGuardians?.find((sg: any) => sg.relationship === 'PADRE')?.guardian;
    const mother = data.studentGuardians?.find((sg: any) => sg.relationship === 'MADRE')?.guardian;

    return (
        <div className="bg-white text-slate-900 p-0 sm:p-8 md:max-w-4xl mx-auto print:m-0 print:p-0">
            {/* HERRAMIENTAS DE IMPRESIÓN (OCULTAS AL IMPRIMIR) */}
            <div className="flex justify-between items-center mb-8 bg-slate-100 p-4 rounded-lg print:hidden">
                <div>
                    <h1 className="font-bold text-lg">Vista Previa de Impresión</h1>
                    <p className="text-sm text-slate-600">Este documento cumple con el formato institucional.</p>
                </div>
                <button 
                    onClick={() => window.print()}
                    className="bg-primary text-white px-6 py-2 rounded font-bold hover:bg-primary/90"
                >
                    🖨️ Imprimir / Guardar PDF
                </button>
            </div>

            {/* DOCUMENTO 1: SOLICITUD DE ADMISIÓN */}
            <div className="border-4 border-slate-200 p-6 min-h-[1056px] relative overflow-hidden">
                <div className="flex justify-between items-start mb-8">
                    <img src="/logo.png" alt="Soul Day Kids" className="h-24 object-contain" />
                    <div className="text-right">
                        <h2 className="text-2xl font-bold text-primary">SOLICITUD DE ADMISIÓN</h2>
                        <h3 className="text-xl font-bold text-primary mb-2">GUARDERÍA</h3>
                        <div className="border border-slate-300 p-2 text-sm">
                            PERIODO LECTIVO: <span className="font-bold underline">{new Date().getFullYear()} - {new Date().getFullYear() + 1}</span>
                        </div>
                    </div>
                    <div className="w-32 h-40 border-2 border-slate-200 flex items-center justify-center text-[10px] text-slate-400 text-center uppercase overflow-hidden">
                        {data.photoUrl ? (
                            <img src={data.photoUrl} alt="Aspirante" className="w-full h-full object-cover" />
                        ) : (
                            <>Foto<br/>Aspirante</>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs mb-6">
                    <p>Fecha de solicitud: <span className="border-b border-black inline-block w-40">{new Date(data.createdAt).toLocaleDateString()}</span></p>
                    <p>Ha solicitado cupo anteriormente: {data.prevAdmissionRequested ? "Si [X] No [ ]" : "Si [ ] No [X]"}</p>
                </div>

                {/* SECCIÓN: DATOS ASPIRANTE */}
                <div className="bg-red-500 text-white font-bold px-2 py-1 mb-4 uppercase text-sm">Datos del Aspirante</div>
                <div className="space-y-4 mb-8">
                    <div className="border-b border-slate-300 pb-1 flex justify-between">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Nombres y Apellidos:</span>
                        <span className="font-bold">{data.firstName} {data.lastName}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                        <div className="border-b border-slate-300 pb-1 flex justify-between">
                            <span className="text-[10px] uppercase font-bold text-slate-500">Grado/Curso:</span>
                            <span className="font-bold">{data.courseApplied || "Por asignar"}</span>
                        </div>
                        <div className="border-b border-slate-300 pb-1 flex justify-between">
                             <span className="text-[10px] uppercase font-bold text-slate-500">Cédula:</span>
                             <span className="font-bold">{data.identification}</span>
                        </div>
                    </div>
                    <div className="border-b border-slate-300 pb-1 flex justify-between">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Dirección Domicilio:</span>
                        <span className="font-bold">{data.address}</span>
                    </div>
                </div>

                {/* SECCIÓN: PADRES */}
                <div className="bg-orange-500 text-white font-bold px-2 py-1 mb-4 uppercase text-sm">Datos del Padre Aspirante</div>
                <table className="w-full text-[10px] border-collapse mb-8">
                    <tbody>
                        <tr>
                            <td className="border border-slate-300 p-2 font-bold w-1/4">Nombres del papá:</td>
                            <td colSpan={3} className="border border-slate-300 p-2 uppercase">
                                {father?.user?.fullName || "No registrado"}
                            </td>
                        </tr>
                        <tr>
                            <td className="border border-slate-300 p-2 font-bold">Cédula:</td>
                            <td className="border border-slate-300 p-2 font-bold">{father?.identificationNumber || "---"}</td>
                            <td className="border border-slate-300 p-2 font-bold">Celular:</td>
                            <td className="border border-slate-300 p-2">{father?.phoneNumber || "---"}</td>
                        </tr>
                    </tbody>
                </table>

                {/* PIE DE PÁGINA 1 */}
                <div className="absolute bottom-10 left-0 right-0 p-8">
                    <div className="flex justify-around mb-4 mt-20">
                        <div className="text-center w-48">
                            <div className="h-16 flex items-center justify-center mb-1">
                                {father?.signatureUrl && <img src={father.signatureUrl} alt="Firma Padre" className="max-h-full max-w-full object-contain" />}
                            </div>
                            <div className="border-t border-black pt-1 text-[10px] uppercase font-bold">Firma del Padre</div>
                        </div>
                        <div className="text-center w-48">
                            <div className="h-16 flex items-center justify-center mb-1">
                                {mother?.signatureUrl && <img src={mother.signatureUrl} alt="Firma Madre" className="max-h-full max-w-full object-contain" />}
                            </div>
                            <div className="border-t border-black pt-1 text-[10px] uppercase font-bold">Firma de la Madre</div>
                        </div>
                    </div>
                    <p className="text-center text-[10px] text-slate-400 mt-4">Guayaquil, Ecuador</p>
                </div>
            </div>

            {/* SALTO DE PÁGINA PARA EL COMPROMISO */}
            <div className="print:break-before-page mt-20"></div>

            <div className="border-4 border-slate-200 p-10 min-h-[1056px] relative">
                <div className="text-center mb-10">
                    <img src="/logo.png" alt="Soul Day Kids" className="h-20 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-primary">ACTA DE COMPROMISO INICIAL</h2>
                    <h3 className="text-lg font-bold text-primary">PREVIA A LA MATRICULACIÓN DE GUARDERÍA</h3>
                </div>

                <div className="text-[11px] leading-relaxed space-y-4 text-justify">
                    <p>Nosotros, <span className="border-b border-black font-bold px-4">Representantes Legales vinculados al sistema</span>, representantes legales del alumno(a) <span className="font-bold underline">{data.firstName} {data.lastName}</span>, acuerdan suscribir el presente contrato...</p>
                    
                    <div className="space-y-4">
                        <p><strong>Cláusula 1: Horario de Ingreso.</strong> El ingreso será únicamente entre las 07:30 y las 08:30am. Después de este horario no se podrá recibir al estudiante.</p>
                        <p><strong>Cláusula 4: Horario de Salida.</strong> La salida es a las 18:30pm. El retraso genera un recargo del 10% ($31) sin excepciones.</p>
                        <p><strong>Cláusula 6: Valor Mensual.</strong> El valor mensual ($310) deberá ser cancelado dentro de los primeros 5 días. Recargo del 15% por pago tardío.</p>
                        <p><strong>Cláusula 8: Estudiantes Enfermos.</strong> No se recibirán niños con síntomas virales. En caso de síntomas, se contactará para retiro inmediato.</p>
                    </div>

                    <div className="bg-slate-50 p-4 border rounded-lg mt-8">
                        <p className="font-bold text-center mb-2">RESPONSABILIDADES DE LA INSTITUCIÓN</p>
                        <p>La institución se compromete a brindar la debida atención, alimentación balanceada y el aseo del estudiante durante su permanencia. Se garantiza entregar al niño/a siempre limpio y en condiciones adecuadas.</p>
                    </div>
                </div>

                <div className="absolute bottom-20 left-0 right-0 p-10">
                    <div className="flex justify-between items-end">
                        <div className="text-center w-1/3">
                            <div className="border-b border-black mb-1 mx-4"></div>
                            <p className="text-[9px] font-bold">FIRMA DEL PADRE</p>
                        </div>
                        <div className="text-center w-1/3">
                            <div className="border-b border-black mb-1 mx-4"></div>
                            <p className="text-[9px] font-bold">FIRMA DE LA MADRE</p>
                        </div>
                        <div className="text-center w-1/3">
                            <div className="border-b border-black mb-1 mx-4"></div>
                            <p className="text-[9px] font-bold">REPRESENTANTE INSTITUCIONAL</p>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                @media print {
                    .no-print { display: none; }
                    body { background: white !important; }
                    @page { margin: 0; size: auto; }
                    .print:shadow-none { box-shadow: none !important; }
                }
            `}</style>
        </div>
    );
}
