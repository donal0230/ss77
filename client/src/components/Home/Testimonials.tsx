import React from 'react';
import styled from 'styled-components';
import { FiStar, FiQuote } from 'react-icons/fi';

const TestimonialsContainer = styled.div`
  background-color: ${props => props.theme.colors.background.primary};
  padding: ${props => props.theme.spacing.xxl} 0;
`;

const TestimonialsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${props => props.theme.spacing.xl};
`;

const TestimonialCard = styled.div`
  background-color: ${props => props.theme.colors.background.secondary};
  border-radius: ${props => props.theme.borderRadius.xl};
  padding: ${props => props.theme.spacing.xl};
  box-shadow: ${props => props.theme.shadows.sm};
  position: relative;
`;

const QuoteIcon = styled.div`
  position: absolute;
  top: ${props => props.theme.spacing.lg};
  right: ${props => props.theme.spacing.lg};
  color: ${props => props.theme.colors.primary};
  opacity: 0.3;
`;

const TestimonialText = styled.p`
  color: ${props => props.theme.colors.text.primary};
  font-size: ${props => props.theme.typography.fontSize.lg};
  line-height: ${props => props.theme.typography.lineHeight.relaxed};
  margin-bottom: ${props => props.theme.spacing.lg};
  font-style: italic;
`;

const TestimonialAuthor = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
`;

const AuthorAvatar = styled.div`
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, #ff8c42);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.white};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
`;

const AuthorInfo = styled.div`
  flex: 1;
`;

const AuthorName = styled.h4`
  font-size: ${props => props.theme.typography.fontSize.md};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text.primary};
  margin-bottom: ${props => props.theme.spacing.xs};
`;

const AuthorRole = styled.p`
  color: ${props => props.theme.colors.text.secondary};
  font-size: ${props => props.theme.typography.fontSize.sm};
`;

const Rating = styled.div`
  display: flex;
  gap: 2px;
  margin-top: ${props => props.theme.spacing.xs};
`;

const StarIcon = styled(FiStar)`
  color: #ffc107;
  font-size: 14px;
`;

const testimonials = [
  {
    text: "핫마켓을 통해 상품권을 구매했는데 정말 안전하고 편리했어요. 가격도 시중보다 저렴하고 배송도 빠르네요!",
    author: "김민수",
    role: "일반 사용자",
    rating: 5
  },
  {
    text: "총판으로 활동하면서 꾸준한 수익을 얻고 있습니다. 시스템이 투명하고 정산도 정확해서 믿고 사용해요.",
    author: "이영희",
    role: "총판",
    rating: 5
  },
  {
    text: "컴퓨터 부품을 구매했는데 품질이 정말 좋아요. 중개 플랫폼이라고 해서 걱정했는데 전혀 문제없었습니다.",
    author: "박준호",
    role: "일반 사용자",
    rating: 5
  }
];

const Testimonials: React.FC = () => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <StarIcon key={index} style={{ opacity: index < rating ? 1 : 0.3 }} />
    ));
  };

  return (
    <TestimonialsContainer>
      <TestimonialsGrid>
        {testimonials.map((testimonial, index) => (
          <TestimonialCard key={index}>
            <QuoteIcon>
              <FiQuote size={24} />
            </QuoteIcon>
            <TestimonialText>"{testimonial.text}"</TestimonialText>
            <TestimonialAuthor>
              <AuthorAvatar>
                {testimonial.author.charAt(0)}
              </AuthorAvatar>
              <AuthorInfo>
                <AuthorName>{testimonial.author}</AuthorName>
                <AuthorRole>{testimonial.role}</AuthorRole>
                <Rating>
                  {renderStars(testimonial.rating)}
                </Rating>
              </AuthorInfo>
            </TestimonialAuthor>
          </TestimonialCard>
        ))}
      </TestimonialsGrid>
    </TestimonialsContainer>
  );
};

export default Testimonials;



