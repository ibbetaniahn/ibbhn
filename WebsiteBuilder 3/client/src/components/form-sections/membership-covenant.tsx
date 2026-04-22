import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { MembershipFormData } from "@shared/schema";

interface MembershipCovenantProps {
  form: UseFormReturn<MembershipFormData>;
}

export function MembershipCovenant({ form }: MembershipCovenantProps) {
  return (
    <Card>
      <CardHeader className="bg-primary/5 border-b">
        <CardTitle className="flex items-center text-2xl">
          <span className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
            4
          </span>
          Pacto de Membresía
          <span className="text-gray-500 text-lg ml-2">(Membership Covenant)</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-8">
        <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed">
          <p className="mb-6">
            Al hacerme miembro de la IBB me comprometo a apoyar la declaración de fe, los principios
            doctrinales, la misión y visión de la iglesia, el gobierno y liderazgo de la iglesia, así como la
            teología del ministerio, sus planes y estrategias, para la gloria de Dios.
          </p>
          
          <p className="mb-6">
            Después de haber cumplido con los requerimientos establecidos por IBB a tales fines, libre,
            voluntariamente y de buena fe, firmo este pacto por el cual me comprometo a:
          </p>

          <div className="space-y-6">
            <div className="border-l-4 border-primary pl-6">
              <h4 className="font-semibold text-gray-900 mb-2">1. Velar por la unidad de la iglesia</h4>
              <p className="text-sm">
                Esto implica aceptar, amar y perdonar al hermano cuando sea necesario, de la misma forma que Cristo me ha aceptado, amado y perdonado.
                <span className="italic"> (Juan 15:12; Romanos 15:7; Colosenses 3:12-13)</span>
              </p>
            </div>

            <div className="border-l-4 border-primary pl-6">
              <h4 className="font-semibold text-gray-900 mb-2">2. Cumplir con mi responsabilidad como creyente</h4>
              <p className="text-sm">
                Esto incluye (pero no se limita a): asistir regularmente a las actividades de la iglesia (Hebreos 10:25), orar por mi iglesia,
                invitar a otros a conocer y recibir las bendiciones de Dios y vivir de tal forma que mi vida
                honre el nombre de Cristo y el de esta iglesia; vivir en integridad y santidad en todas las
                áreas de mi vida <span className="italic">(Filipenses 1:4-5; Efesios 4:1)</span>
              </p>
            </div>

            <div className="border-l-4 border-primary pl-6">
              <h4 className="font-semibold text-gray-900 mb-2">3. Servir a Dios en mi iglesia</h4>
              <p className="text-sm">
                Por tanto, es mi responsabilidad poner mis dones y talentos
                al servicio de este cuerpo de Cristo, de forma prioritaria para el fortalecimiento de esta
                congregación <span className="italic">(1 Pedro 4:10)</span>
              </p>
            </div>

            <div className="border-l-4 border-primary pl-6">
              <h4 className="font-semibold text-gray-900 mb-2">4. Apoyar financieramente a esta iglesia</h4>
              <p className="text-sm">
                En este sentido, entiendo que es responsabilidad
                de los miembros de la iglesia el aportar económicamente de manera regular para que los
                compromisos que la iglesia enfrenta puedan ser honrados (pagados) oportunamente. En
                otras palabras, entiendo que la "obra del ministerio" necesita de mis recursos económicos
                para poder llevarse a cabo.
              </p>
            </div>

            <div className="border-l-4 border-primary pl-6">
              <h4 className="font-semibold text-gray-900 mb-2">5. Apoyar a mis líderes</h4>
              <p className="text-sm">
                Como lo instruye la Palabra de Dios <span className="italic">(Hebreos 13:17)</span>
              </p>
            </div>

            <div className="border-l-4 border-primary pl-6">
              <h4 className="font-semibold text-gray-900 mb-2">6. Reconozco y acepto que:</h4>
              <div className="space-y-3 text-sm">
                <p><strong>a.</strong> En caso de incurrir en pecado que requiera confesión, amonestación o disciplina
                pública, es responsabilidad de los líderes de la IBB llevar a cabo el proceso
                bíblico, según Mateo 18:15-20, por lo que acepto libremente someterme a dicho
                proceso.</p>
                
                <p><strong>b.</strong> En caso de falta de arrepentimiento de mi parte, a juicio de las autoridades
                pastorales de la IBB, puedo ser expulsado de la iglesia, en conformidad con lo
                estipulado en la Palabra en el texto antes citado. En ese caso quedaría sin efecto
                mi condición de miembro <span className="italic">(2 Tesalonicenses 3:14-15, 1 Corintios 5:2, Tito 3:10,
                Gálatas 6:1)</span>.</p>
                
                <p><strong>c.</strong> Estas medidas, son necesarias y beneficiosas tanto para cada miembro individual
                como para la congregación en general.</p>
                
                <p><strong>d.</strong> El objetivo de estas medidas disciplinarias prescritas por la Palabra de Dios están
                dirigidas a fortalecer mi comunión con el Señor y con la iglesia; y como tal, esto
                resultaría en una bendición para mi vida, dando con ello gloria a Dios.</p>

                <p><strong>e.</strong> En caso de incurrir en una falta que amerite confrontación, amonestación,
                disciplina, expulsión o cualquier otro tipo de sanción de parte de las autoridades
                pastorales de la IBB, más que ejerciendo una facultad, dichas autoridades
                pastorales estarían cumpliendo un mandato bíblico, por lo que al momento de
                ejercer cualquier proceso de confrontación, amonestación, disciplina o expulsión
                no lo estarían haciendo a título personal, sino en sujeción a la Palabra de Dios.</p>

                <p><strong>f.</strong> Dios ha dejado instrucciones para que su iglesia se maneje bajo su señorío.
                Por tanto, en caso de incurrir en pecado que implique confrontación, amonestación,
                disciplina, expulsión o cualquier otro tipo de sanción, conforme al proceso bíblico
                de los textos antes citados, reconozco a las autoridades pastorales de la IBB y no a
                una jurisdicción secular, como las únicas competentes para cumplir dicho
                procedimiento e imponer la sanción que corresponda. Dios nos dejó directrices
                específicas en su Palabra y como cristiano así las reconozco y las acepto, como
                estipuladas en <span className="italic">1 Corintios 6:1-7</span>.</p>

                <p><strong>g.</strong> En caso de recurrir en algún momento a consejería con alguna de las autoridades
                pastorales o líderes de la IBB, dicho proceso se seguirá de conformidad con el
                patrón bíblico, y reconozco la facultad de dichas autoridades o líderes de
                referirme a cualquier médico para el caso de que las razones que motiven la
                consejería tengan su origen en problemas físicos del cuerpo. Las autoridades
                pastorales de la IBB estarían en ese caso autorizadas para comunicarme tal
                decisión.</p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-400">
              <p className="text-sm text-gray-700 leading-relaxed">
                Como consecuencia de todo lo anterior, dejo en manos de Dios y de mis líderes el manejo de los
                asuntos de esta iglesia, incluyendo los asuntos de disciplina y consejería pastoral ya
                mencionados anteriormente.
              </p>
              
              <p className="text-sm text-gray-700 leading-relaxed mt-3">
                Mi firma a este pacto deja sin efecto cualquier otro que haya sido suscrito por mí con anterioridad.
                Reconozco que las autoridades pastorales de IBB tienen plena facultad para introducir los cambios
                necesarios a los pactos de membresía de la iglesia, este y cualquier otro. Esto con la finalidad de
                adecuarlos cuando las circunstancias imperantes lo ameriten, para preservar no sólo a la iglesia
                como institución eclesiástica, sino también los valores morales y los principios teológicos
                contenidos en las Sagradas Escrituras. Entiendo que estas medidas no solo protegen a la iglesia
                como institución, sino también las ovejas o miembros puestos bajo el cuidado pastoral, por el
                Señor Jesucristo.
              </p>
            </div>
          </div>

          {/* Agreement Checkbox */}
          <div className="mt-8 p-6 bg-gray-50 rounded-lg">
            <FormField
              control={form.control}
              name="covenantAgreement"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-medium text-gray-900">
                      Acepto y me comprometo a cumplir con este Pacto de Membresía
                      <span className="text-gray-500 block mt-1">(I accept and commit to fulfilling this Membership Covenant)</span>
                      <span className="text-red-500">*</span>
                    </FormLabel>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
