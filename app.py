from flask import Flask, render_template, request, jsonify
from flask_cors import CORS

app = Flask(__name__, 
            static_folder='static',
            static_url_path='/static')
CORS(app)

# Career Database
CAREER_DATA = {
    "Software Developer": {
        "skills": ["programming", "problem solving", "logical thinking", "debugging", "coding"],
        "interests": ["technology", "computers", "innovation", "creating"],
        "education": ["bachelor", "master", "bootcamp"],
        "description": "Design, develop, and maintain software applications and systems.",
        "salary": "$75,000 - $150,000",
        "growth": "22% (Much faster than average)"
    },
    "Data Scientist": {
        "skills": ["statistics", "programming", "machine learning", "data analysis", "python"],
        "interests": ["data", "analytics", "research", "patterns", "mathematics"],
        "education": ["bachelor", "master", "phd"],
        "description": "Analyze complex data to help organizations make better decisions.",
        "salary": "$85,000 - $165,000",
        "growth": "36% (Much faster than average)"
    },
    "UX/UI Designer": {
        "skills": ["design", "creativity", "user research", "prototyping", "visual design"],
        "interests": ["design", "art", "user experience", "aesthetics", "creativity"],
        "education": ["bachelor", "associate", "bootcamp"],
        "description": "Create intuitive and visually appealing user interfaces for digital products.",
        "salary": "$65,000 - $120,000",
        "growth": "16% (Faster than average)"
    },
    "Marketing Manager": {
        "skills": ["communication", "strategy", "analytics", "creativity", "leadership"],
        "interests": ["business", "communication", "strategy", "people", "creativity"],
        "education": ["bachelor", "master"],
        "description": "Plan and execute marketing strategies to promote products or services.",
        "salary": "$70,000 - $140,000",
        "growth": "10% (Faster than average)"
    },
    "Registered Nurse": {
        "skills": ["patient care", "medical knowledge", "empathy", "communication", "attention to detail"],
        "interests": ["healthcare", "helping people", "medicine", "caregiving"],
        "education": ["associate", "bachelor"],
        "description": "Provide and coordinate patient care in various healthcare settings.",
        "salary": "$60,000 - $95,000",
        "growth": "6% (Faster than average)"
    },
    "Financial Analyst": {
        "skills": ["analytical thinking", "finance", "excel", "forecasting", "reporting"],
        "interests": ["finance", "business", "numbers", "economics", "investing"],
        "education": ["bachelor", "master"],
        "description": "Analyze financial data to guide business investment decisions.",
        "salary": "$65,000 - $110,000",
        "growth": "9% (Faster than average)"
    },
    "Graphic Designer": {
        "skills": ["design", "creativity", "adobe suite", "visual communication", "typography"],
        "interests": ["art", "design", "creativity", "visual arts", "aesthetics"],
        "education": ["bachelor", "associate", "self-taught"],
        "description": "Create visual concepts to communicate ideas that inspire and inform consumers.",
        "salary": "$45,000 - $75,000",
        "growth": "3% (Average)"
    },
    "Project Manager": {
        "skills": ["leadership", "organization", "communication", "planning", "problem solving"],
        "interests": ["business", "leadership", "organization", "coordination", "strategy"],
        "education": ["bachelor", "master"],
        "description": "Plan, organize, and oversee projects to ensure they are completed on time and within budget.",
        "salary": "$70,000 - $130,000",
        "growth": "11% (Faster than average)"
    },
    "Teacher": {
        "skills": ["communication", "patience", "creativity", "subject expertise", "empathy"],
        "interests": ["education", "helping people", "learning", "mentoring", "communication"],
        "education": ["bachelor", "master"],
        "description": "Educate students in various subjects and help them develop critical thinking skills.",
        "salary": "$45,000 - $75,000",
        "growth": "4% (Average)"
    },
    "Mechanical Engineer": {
        "skills": ["engineering", "math", "problem solving", "CAD", "physics"],
        "interests": ["engineering", "technology", "design", "problem solving", "innovation"],
        "education": ["bachelor", "master"],
        "description": "Design, develop, and test mechanical devices and systems.",
        "salary": "$70,000 - $115,000",
        "growth": "7% (Faster than average)"
    }
}

def calculate_score(user_data, career_data):
    """Calculate match score between user profile and career requirements"""
    score = 0
    
    # Skills matching (40% weight)
    user_skills = [s.strip().lower() for s in user_data['skills'].split(',') if s.strip()]
    career_skills = [s.lower() for s in career_data['skills']]
    
    skill_matches = sum(1 for skill in user_skills if any(career_skill in skill or skill in career_skill for career_skill in career_skills))
    if user_skills:
        score += (skill_matches / len(user_skills)) * 40
    
    # Interests matching (40% weight)
    user_interests = [i.strip().lower() for i in user_data['interests'].split(',') if i.strip()]
    career_interests = [i.lower() for i in career_data['interests']]
    
    interest_matches = sum(1 for interest in user_interests if any(career_interest in interest or interest in career_interest for career_interest in career_interests))
    if user_interests:
        score += (interest_matches / len(user_interests)) * 40
    
    # Education matching (20% weight)
    user_education = user_data['education'].lower()
    if user_education in [e.lower() for e in career_data['education']]:
        score += 20
    
    return round(score, 2)

@app.route('/')
def index():
    """Serve the frontend"""
    return render_template('index.html')

@app.route('/recommend', methods=['POST'])
def recommend():
    """Get career recommendations based on user input"""
    try:
        user_data = request.get_json()
        
        # Validate input
        if not user_data.get('skills') or not user_data.get('interests') or not user_data.get('education'):
            return jsonify({'error': 'Please fill in all fields'}), 400
        
        # Calculate scores for all careers
        recommendations = []
        for career_name, career_data in CAREER_DATA.items():
            score = calculate_score(user_data, career_data)
            
            if score > 10:  # Minimum threshold
                recommendations.append({
                    'name': career_name,
                    'score': score,
                    'description': career_data['description'],
                    'salary': career_data['salary'],
                    'growth': career_data['growth']
                })
        
        # Sort by score (highest first)
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        
        return jsonify(recommendations)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
