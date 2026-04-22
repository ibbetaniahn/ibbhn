import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UseFormReturn } from "react-hook-form";
import { MembershipFormData } from "@shared/schema";

interface DoctrinalStatementProps {
  form: UseFormReturn<MembershipFormData>;
}

export function DoctrinalStatement({ form }: DoctrinalStatementProps) {
  const doctrinalQuestions = [
    {
      name: "agreeToStatutes" as const,
      question: "¿Está dispuesto a someterse a los estatutos establecidos por IBB?",
      englishQuestion: "(Are you willing to submit to the statutes established by IBB?)",
    },
    {
      name: "readStatement" as const,
      question: "¿Ha leído la declaración doctrinal de la IBB?",
      englishQuestion: "(Have you read the doctrinal statement of IBB?)",
    },
    {
      name: "agreeWithStatement" as const,
      question: "¿Está de acuerdo con lo contenido en la declaración doctrina de la IBB?",
      englishQuestion: "(Do you agree with the content of the doctrinal statement of IBB?)",
    },
    {
      name: "hasDisagreements" as const,
      question: "¿Tiene desacuerdos teológicos con la declaración doctrina de la IBB?",
      englishQuestion: "(Do you have theological disagreements with the doctrinal statement of IBB?)",
    },
  ];

  return (
    <Card>
      <CardHeader className="bg-primary/5 border-b">
        <CardTitle className="flex items-center text-2xl">
          <span className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
            2
          </span>
          Declaración Doctrinal
          <span className="text-gray-500 text-lg ml-2">(Doctrinal Statement)</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-8 space-y-8">
        {doctrinalQuestions.map((q) => (
          <FormField
            key={q.name}
            control={form.control}
            name={q.name}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  {q.question}
                  <span className="text-gray-500 block mt-1">{q.englishQuestion}</span>
                  <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <RadioGroup 
                    value={field.value} 
                    onValueChange={field.onChange}
                    className="flex space-x-6"
                  >
                    <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <RadioGroupItem value="Sí" id={`${q.name}-yes`} />
                      <Label htmlFor={`${q.name}-yes`} className="text-sm font-medium cursor-pointer">
                        Sí <span className="text-gray-500">(Yes)</span>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <RadioGroupItem value="No" id={`${q.name}-no`} />
                      <Label htmlFor={`${q.name}-no`} className="text-sm font-medium cursor-pointer">
                        No
                      </Label>
                    </div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}

        {/* Follow-up Question */}
        <FormField
          control={form.control}
          name="disagreements"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Si respondió sí, indique cuáles son:
                <span className="text-gray-500 block mt-1">(If you answered yes, please indicate what they are:)</span>
              </FormLabel>
              <FormControl>
                <Textarea 
                  rows={4} 
                  placeholder="Por favor explique cualquier desacuerdo teológico..."
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
}
