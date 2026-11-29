import { Marco, Texto } from '@/shared/ui';
import { PerfilPropio } from '@/features/duelos/components/PerfilPropio';

/**
 * «Who am I in this app», which is a question with its own page.
 *
 * In the app this is reached from a tab; here it is a route, so a
 * learner can land on it from a link and the browser's back button
 * does the right thing. The app's «Atrás» button is gone for the
 * same reason: the browser already has one, and a second one that
 * does something slightly different is worse than none.
 */
export default function Perfil() {
  return (
    <Marco>
      <div className="flex flex-col gap-6">
        <Texto estilo="titulo-grande">Mi perfil</Texto>
        <PerfilPropio />
      </div>
    </Marco>
  );
}
