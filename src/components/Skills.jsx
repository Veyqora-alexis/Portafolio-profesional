import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useState } from 'react'

// ICONOS
import { 
  FaHtml5, FaCss3Alt, FaReact, FaNodeJs, FaGitAlt, FaJava, FaAngular, FaPython, FaVuejs,
  FaDatabase, FaCode 
} from "react-icons/fa";

import { 
  SiJavascript, SiMongodb, SiMysql, SiTypescript, SiPostman, SiVite, SiSwagger, SiJupyter 
} from "react-icons/si";

import { DiDotnet } from "react-icons/di";


// 🔥 BARRAS PRINCIPALES (TOP)
const skillCategories = [
  {
    title: 'FRONTEND',
    color: '#00f5ff',
    icon: '🎨',
    skills: [
      { name: 'React / Next.js', level: 90, years: '3 años' },
      { name: 'JavaScript ES6+', level: 88, years: '4 años' },
      { name: 'HTML5 & CSS3', level: 95, years: '4 años' },
      { name: 'TailwindCSS', level: 92, years: '2 años' },
      { name: 'Framer Motion', level: 80, years: '1 año' },
      { name: 'TypeScript', level: 80, years: '1 año' },
    ]
  },
  {
    title: 'BACKEND',
    color: '#00ff88',
    icon: '⚙️',
    skills: [
      { name: 'Node.js', level: 85, years: '2 años' },
      { name: 'Express.js', level: 80, years: '2 años' },
      { name: 'Java / Spring', level: 90, years: '2 años' },
      { name: 'Python', level: 75, years: '1 año' },
      { name: 'REST APIs', level: 90, years: '3 años' },
    ]
  },
  {
    title: 'TOOLS & DevOps',
    color: '#bf5af2',
    icon: '🛠️',
    skills: [
      { name: 'Git & GitHub', level: 95, years: '4 años' },
      { name: 'Docker', level: 70, years: '1 año' },
      { name: 'Vite / Webpack', level: 85, years: '2 años' },
      { name: 'Figma', level: 80, years: '2 años' },
      { name: 'VS Code', level: 98, years: '4 años' },
    ]
  },
]

// 🔥 GRID COMPLETO (ABAJO)
const categories = [
  {
    title: "Frontend",
    color: '#00f5ff',
    skills: [
      { name:"HTML", level:90, icon:<FaHtml5 className="text-orange-500"/> },
      { name:"CSS", level:85, icon:<FaCss3Alt className="text-blue-500"/> },
      { name:"JavaScript", level:88, icon:<SiJavascript className="text-yellow-400"/> },
      { name:"React", level:85, icon:<FaReact className="text-cyan-400"/> },
      { name:"Angular", level:70, icon:<FaAngular className="text-red-600"/> },
      { name:"Vue", level:65, icon:<FaVuejs className="text-green-500"/> },
      { name:"TypeScript", level:80, icon:<SiTypescript className="text-blue-500"/> },
    ]
  },
  {
    title: "Backend",
    color: '#00ff88',
    skills: [
      { name:"Node.js", level:85, icon:<FaNodeJs className="text-green-500"/> },
      { name:"Java", level:90, icon:<FaJava className="text-red-500"/> },
      { name:"C#", level:75, icon:<DiDotnet className="text-purple-500"/> },
      { name:"Python", level:75, icon:<FaPython className="text-yellow-500"/> },
    ]
  },
  {
    title: "Bases de Datos",
    color: '#f59e0b',
    skills: [
      { name:"MongoDB", level:80, icon:<SiMongodb className="text-green-600"/> },
      { name:"MySQL", level:85, icon:<SiMysql className="text-blue-400"/> },
      { name:"SQL Server", level:75, icon:<FaDatabase className="text-red-500"/> },
    ]
  },
  {
    title: "Herramientas",
    color: '#bf5af2',
    skills: [
      { name:"Git", level:95, icon:<FaGitAlt className="text-orange-600"/> },
      { name:"Postman", level:85, icon:<SiPostman className="text-orange-500"/> },
      { name:"Vite", level:80, icon:<SiVite className="text-purple-500"/> },
      { name:"Swagger", level:75, icon:<SiSwagger className="text-green-500"/> },
      { name:"Jupyter", level:70, icon:<SiJupyter className="text-orange-500"/> },
      { name:"VS Code", level:98, icon:<FaCode className="text-blue-500"/> },
    ]
  },
  {
    title: "Ofimática",
    color: '#ff2d78',
    skills: [
      { name:"Excel", level:85, icon:<FaCode className="text-green-500"/> },
      { name:"Word", level:90, icon:<FaCode className="text-blue-500"/> },
      { name:"PowerPoint", level:88, icon:<FaCode className="text-red-500"/> },
    ]
  }
]

// 🔥 BARRA ANIMADA con shimmer
const SkillBar = ({ skill, color, inView, index }) => (
  <div>
    <div className="flex justify-between text-sm mb-1">
      <span>{skill.name}</span>
      <span style={{ color }}>{skill.level}%</span>
    </div>

    <div className="h-[3px] bg-gray-700 rounded overflow-hidden">
      <motion.div
        className="h-full rounded relative overflow-hidden"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={inView ? { width: `${skill.level}%` } : {}}
        transition={{ duration: 1.2, delay: index * 0.1, ease: 'easeOut' }}
      >
        {/* Shimmer sweep */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)',
            width: '60%',
          }}
          animate={{ x: ['-100%', '250%'] }}
          transition={{
            duration: 1,
            delay: index * 0.1 + 1.2,
            repeat: Infinity,
            repeatDelay: 2.5,
            ease: 'easeInOut',
          }}
        />
      </motion.div>
    </div>
  </div>
)

const Skills = () => {
  const [ref, inView] = useInView({ triggerOnce: true })
  const [activeTab, setActiveTab] = useState(0)

  return (
    <section id="skills" className="py-24">
      <div ref={ref} className="max-w-7xl mx-auto px-6">

        {/* HEADER */}
        <h2 className="text-4xl font-bold mb-10">
          MY <span className="text-cyan-400">SKILLS</span>
        </h2>

        {/* TABS */}
        <div className="flex gap-3 mb-8">
          {skillCategories.map((cat, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              className="px-4 py-2 rounded"
              style={{
                background: activeTab === i ? cat.color : '#111'
              }}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* BARRAS */}
        <div className="space-y-4 mb-20">
          {skillCategories[activeTab].skills.map((skill, i) => (
            <SkillBar
              key={i}
              skill={skill}
              color={skillCategories[activeTab].color}
              inView={inView}
              index={i}
            />
          ))}
        </div>

        {/* GRID COMPLETO */}
        <div className="space-y-12">
          {categories.map((cat, i) => (
            <div key={i}>
              <h3 className="text-xl mb-6">{cat.title}</h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {cat.skills.map((skill, j) => (
                  <motion.div
                    key={j}
                    whileHover={{ scale: 1.08 }}
                    className="p-4 rounded-xl"
                    style={{
                      background: 'rgba(15, 15, 25, 0.7)',
                      border: `1px solid rgba(255,255,255,0.08)`,
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {skill.icon}
                      <span>{skill.name}</span>
                    </div>

                    <div className="h-2 bg-gray-800 rounded overflow-hidden">
                      <motion.div
                        className="h-full rounded relative overflow-hidden"
                        style={{ background: cat.color }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.level}%` }}
                        transition={{ duration: 1.2, delay: j * 0.08, ease: 'easeOut' }}
                      >
                        {/* Shimmer sweep */}
                        <motion.div
                          className="absolute inset-0"
                          style={{
                            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)',
                            width: '60%',
                          }}
                          animate={{ x: ['-100%', '250%'] }}
                          transition={{
                            duration: 1,
                            delay: j * 0.08 + 1.2,
                            repeat: Infinity,
                            repeatDelay: 2.5,
                            ease: 'easeInOut',
                          }}
                        />
                      </motion.div>
                    </div>

                    <span className="text-xs" style={{ color: cat.color }}>{skill.level}%</span>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default Skills