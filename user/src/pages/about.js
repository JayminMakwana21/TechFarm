import React from 'react';
import Searchbar from '../component/searchbar';

function About() {
  function insta() {
    // This function is empty, but it's used in an onClick.
    // The link is wrapped in an `<a>` tag, so the onClick is redundant.
  }

  // Function to handle image errors
  const handleImageError = (e, memberName) => {
    console.log(`Image failed to load for ${memberName}:`, e.target.src);
    e.target.style.display = 'none';
    if (e.target.nextSibling) {
      e.target.nextSibling.style.display = 'flex';
    }
  };

  const teamMembers = [
    {
      name: 'Safwan Patel',
      role: 'Web Developer',
      description: 'Full-stack developer specializing in modern web technologies and agricultural platform development.',
      imgSrc: './resource/images/aboutus/safwanpatel.jpg',
    },
    {
      name: 'Harsh Prajapati',
      role: 'Web Developer',
      description: 'Frontend developer focused on creating user-friendly interfaces and responsive web applications.',
      imgSrc: './resource/images/aboutus/harshprajapati.jpg',
    },
    {
      name: 'Jay Padhiyar',
      role: 'Web Developer',
      description: 'Backend developer specializing in database management and server-side technologies for web applications.',
      imgSrc: './resource/images/aboutus/jaypadhiyar.jpg',
    },
    {
      name: 'Jaymin Makwana',
      role: 'Web Developer',
      description: 'Full-stack developer with expertise in modern frameworks and agricultural technology solutions.',
      imgSrc: './resource/images/aboutus/jayminmakwana.jpg',
    },
  ];

  return (
    <>
      <Searchbar />
      <div className="about-page-container">
        {/* Hero Section */}
        <section className="about-hero">
          <div className="container-modern">
            <h1 className="hero-title">About Tech-Farm</h1>
            <p className="hero-subtitle">
              Cultivating the future of agriculture through technology, knowledge, and community.
            </p>
          </div>
        </section>

        {/* Our Story Section */}
        <section className="section-padding story-section">
          <div className="container-modern">
            <div className="story-grid">
              <div className="story-image-container">
                <img
                  src="resource/images/aboutus/AdobeStock_359664176_Preview.jpeg"
                  alt="Farm landscape"
                  className="story-image"
                />
              </div>
              <div className="story-content">
                <h2 className="section-title">Our Mission & Story</h2>
                <p className="story-text">
                  We belong to the farmer family, and they do not have proper
                  knowledge about farming and the latest products and equipment
                  using which they improve the quality of grains and make more
                  money. They also sell the products and equipment at a genuine
                  price, and normal people who are interested in planting are not
                  sure which fertiliser is suitable for them; we provide proper
                  guidance to them. and not everyone understands English, so we
                  provide multilingual support, and other websites do not provide
                  proper guidance on government schemes and subsidies; we help
                  them so they can access it.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Vision Section */}
        <section className="section-padding vision-section">
          <div className="container-modern text-center">
            <i className="fa fa-bullseye vision-icon"></i>
            <h2 className="section-title">Our Vision</h2>
            <p className="vision-text">
              To empower every individual with the proper knowledge and tools for successful and sustainable farming, bridging the gap between traditional practices and modern innovation.
            </p>
          </div>
        </section>

        {/* Team Section */}
        <section className="section-padding team-section">
          <div className="container-modern">
            <div className="text-center">
              <h2 className="section-title">Meet Our Team</h2>
              <p className="section-subtitle">The passionate minds behind Tech-Farm</p>
            </div>
            <div className="team-grid">
              {teamMembers.map((member, index) => (
                <div key={index} className="team-card">
                  <div className="team-card-image-wrapper">
                    <img
                      src={member.imgSrc}
                      alt={member.name}
                      className="team-member-image"
                      onError={(e) => handleImageError(e, member.name)}
                    />
                     <div
                        className="member-placeholder"
                        style={{
                          height: '100%',
                          width: '100%',
                          background: 'linear-gradient(135deg, #4CAF50, #45a049)',
                          display: 'none',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '4rem',
                          color: 'white',
                          borderRadius: '50%',
                        }}
                      >
                        👨‍💻
                      </div>
                  </div>
                  <div className="team-card-content">
                    <h3 className="member-name">{member.name}</h3>
                    <h6 className="member-role">{member.role}</h6>
                    <p className="member-desc">{member.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Instagram CTA */}
        <section className="section-padding cta-section">
          <div className="container-modern">
            <div className="cta-card">
              <div className="cta-icon">
                <i className="fa fa-instagram"></i>
              </div>
              <div className="cta-content">
                <h3>Follow Us on Instagram</h3>
                <p>Stay updated with our latest news, tips, and community stories.</p>
              </div>
              <a href={'https://www.instagram.com/accounts/login/'} target="_blank" rel="noopener noreferrer" className="cta-button">
                Follow Now <span>&rarr;</span>
              </a>
            </div>
          </div>
        </section>
      </div>

      <style jsx>{`
        .about-page-container {
          background: #f8f9fa;
        }
        .section-padding {
          padding: 80px 20px;
        }
        .container-modern {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 15px;
        }
        .text-center {
          text-align: center;
        }

        /* Hero Section */
        .about-hero {
          background: linear-gradient(rgba(46, 125, 50, 0.8), rgba(25, 135, 84, 0.7)), url('https://images.unsplash.com/photo-1499529112087-3cb3b73cec95?auto=format&fit=crop&w=1920&q=80');
          background-size: cover;
          background-position: center;
          padding: 100px 20px;
          text-align: center;
          color: white;
        }
        .hero-title {
          font-size: 3.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          text-shadow: 1px 1px 3px rgba(0,0,0,0.3);
        }
        .hero-subtitle {
          font-size: 1.3rem;
          max-width: 700px;
          margin: 0 auto;
          opacity: 0.9;
        }

        /* Story Section */
        .story-section { background-color: #ffffff; }
        .story-grid {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 50px;
          align-items: center;
        }
        .story-image-container {
          border-radius: 15px;
          overflow: hidden;
          box-shadow: 0 15px 30px rgba(0,0,0,0.1);
        }
        .story-image {
          width: 100%;
          height: auto;
          display: block;
          transition: transform 0.4s ease;
        }
        .story-image:hover { transform: scale(1.05); }
        .section-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: #2E7D32;
          margin-bottom: 1.5rem;
        }
        .story-text {
          font-size: 1.1rem;
          line-height: 1.7;
          color: #555;
        }

        /* Vision Section */
        .vision-section { background-color: #F1F8E9; }
        .vision-icon {
          font-size: 4rem;
          color: #4CAF50;
          margin-bottom: 1.5rem;
        }
        .vision-text {
          font-size: 1.2rem;
          max-width: 800px;
          margin: 0 auto;
          line-height: 1.7;
          color: #555;
        }

        /* Team Section */
        .team-section { background-color: #ffffff; }
        .section-subtitle {
          font-size: 1.2rem;
          color: #7F8C8D;
          margin-bottom: 4rem;
        }
        .team-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 30px;
        }
        .team-card {
          background: #f8f9fa;
          border-radius: 15px;
          padding: 30px;
          text-align: center;
          transition: all 0.3s ease;
          border: 1px solid #e9ecef;
        }
        .team-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.1);
        }
        .team-card-image-wrapper {
          width: 150px;
          height: 150px;
          border-radius: 50%;
          overflow: hidden;
          margin: 0 auto 20px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
          border: 4px solid white;
        }
        .team-member-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .member-name {
          font-size: 1.4rem;
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 5px;
        }
        .member-role {
          color: #4CAF50;
          font-weight: 500;
          margin-bottom: 15px;
        }
        .member-desc {
          font-size: 0.95rem;
          color: #666;
          line-height: 1.6;
        }

        /* CTA Section */
        .cta-section { background-color: #f8f9fa; }
        .cta-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: linear-gradient(135deg, #e1306c, #c13584);
          color: white;
          padding: 40px;
          border-radius: 15px;
          box-shadow: 0 10px 30px rgba(225, 48, 108, 0.2);
        }
        .cta-icon { font-size: 3rem; }
        .cta-content h3 {
          font-size: 1.8rem;
          margin: 0 0 5px 0;
        }
        .cta-content p {
          margin: 0;
          opacity: 0.9;
        }
        .cta-button {
          background: white;
          color: #e1306c;
          border: none;
          padding: 12px 25px;
          border-radius: 25px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
        }
        .cta-button:hover {
          transform: scale(1.05);
          box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        }

        @media (max-width: 768px) {
          .hero-title { font-size: 2.5rem; }
          .section-title { font-size: 2rem; }
          .cta-card { flex-direction: column; text-align: center; gap: 20px; }
        }
        @media (max-width: 992px) {
          .story-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  )
}

export default About
