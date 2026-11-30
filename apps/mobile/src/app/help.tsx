import { LifeBuoy } from 'lucide-react-native';
import { View } from 'react-native';

import { CustomHeader } from '@/components/navigation';
import { Accordion, AppText, Screen } from '@/components/ui';
import { FAQ_SECTIONS } from '@/features/help/faqs';
import { colors } from '@/theme';

export default function HelpScreen() {
  return (
    <Screen>
      <CustomHeader title="Help and support" showBack />

      {FAQ_SECTIONS.map((section, index) => (
        <View key={section.title} className={index > 0 ? 'mt-6' : undefined}>
          <AppText variant="overline" tone="muted" className="mb-2 ml-1">
            {section.title}
          </AppText>
          <View className="gap-2">
            {section.items.map((faq) => (
              <Accordion key={faq.question} title={faq.question}>
                <AppText variant="bodySm" tone="secondary" className="py-3">
                  {faq.answer}
                </AppText>
              </Accordion>
            ))}
          </View>
        </View>
      ))}

      <View className="mt-8 flex-row items-start rounded-lg border border-line bg-surface-card p-4">
        <LifeBuoy size={20} color={colors.accent.DEFAULT} />
        <View className="ml-3 flex-1">
          <AppText variant="cardTitle">Still need help?</AppText>
          <AppText variant="bodySm" tone="secondary" className="mt-1">
            Phone and email support will be added before launch.
          </AppText>
        </View>
      </View>
    </Screen>
  );
}
